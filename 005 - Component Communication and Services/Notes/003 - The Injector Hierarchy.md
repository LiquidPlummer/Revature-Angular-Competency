# The Injector Hierarchy

So far every service has lived in one place, the **root injector**, which gives the whole app one shared instance. Sometimes one instance is wrong: two search panels on the same page shouldn't share a search term. Angular lets a component provide a service itself, creating a copy that belongs to that component. To see when that's useful, and how it goes wrong, we need the way Angular looks dependencies up.

---

## Injectors Follow the Component Tree

The root injector isn't the only injector. Any component can declare a `providers` array, and that component then gets an injector of its own:

```typescript
@Component({
  selector: 'app-course-search',
  providers: [SearchState],
  templateUrl: './course-search.html',
})
export class CourseSearch {
  private state = inject(SearchState);
}
```

*A component-level provider. This component's injector can create its own `SearchState`.*

The injectors form a **hierarchy** that follows the component tree, with the root injector at the top. When a component calls `inject(X)`, Angular searches upward and uses the first provider it finds:

1. The component's own `providers`.
2. Its parent's, then its grandparent's, and so on up the tree.
3. The root injector, where `@Service()` classes and the `providers` from `app.config.ts` live.

If the search reaches the top without finding a provider, Angular throws `NG0201: No provider found for …`.

```
root injector        Enrollments (one for the app)
└── App
    ├── CourseSearch       providers: [SearchState]  → its own SearchState
    │   └── SearchBox      inject(SearchState)       → finds CourseSearch's
    └── CourseSearch       providers: [SearchState]  → another SearchState
        └── SearchBox      inject(SearchState)       → finds this one's
```

*Each `CourseSearch` provides its own `SearchState`, and each `SearchBox` finds the nearest one above it. Both still share the root `Enrollments`.*

---

## A Component-Level Provider Gives Each Instance Its Own Copy

A service listed in a component's `providers` is created **once per instance of that component**:

- Each `CourseSearch` on the page gets its own `SearchState`, so typing in one search doesn't change the other.
- The component's children and descendants share their ancestor's copy, so a `SearchBox` and a `SearchResults` inside the same `CourseSearch` see the same state.
- The instance is **created with the component and destroyed with it**. Remove the `CourseSearch` (say, with an `@if`), and its `SearchState` goes too. Bring it back and it starts fresh.

That makes a component-level provider the right tool for state that belongs to one part of the screen: a multi-step form's progress, a panel's filters, the selection in one table. A root singleton would leak that state between instances and keep it alive after the component is gone.

### The Trap: Providing a Service "To Make It Available"

Because `providers` *creates* an instance, adding a service there has a side effect that's easy to miss. Suppose a course card can't seem to find `Enrollments`, and someone adds it to the card's `providers` to make sure it's available:

```typescript
@Component({
  selector: 'app-course-card',
  providers: [Enrollments],      // a new Enrollments for every card
  templateUrl: './course-card.html',
})
export class CourseCard {
  private enrollments = inject(Enrollments);
}
```

*A well-meant provider that breaks shared state.*

Everything builds and runs. But now each card has its own private `Enrollments`, created with the card. Clicking **Enroll** updates that card's copy, while the header badge still reads the root instance, so the badge never moves. Nothing errors; the components simply disagree.

The rule: **list a service in `providers` only when we want a new instance there.** A `@Service()` class is already available everywhere. And services never go in `imports`, which is only for components, directives and pipes; listing one there fails with `NG2012: Component imports must be standalone components, directives, pipes, or must be NgModules`.

---

## `@Service({ autoProvided: false })`

`SearchState` only makes sense inside a `CourseSearch`. As a plain `@Service()`, though, it's also available from the root, so a component that forgot to provide it would silently get one app-wide instance, shared by every search on the page.

We can say that the service has no app-wide instance:

```typescript
import { Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class SearchState {
  readonly term = signal('');
}
```

*A service that exists only where a component provides it.*

With `autoProvided: false`, the service isn't registered in the root injector. It works exactly as before wherever a component lists it in `providers`. Anywhere else, `inject(SearchState)` finds no provider and fails with `NG0201: No provider found for …`. The mistake that would otherwise produce quietly shared state becomes an error we can't miss.

Use it for services designed to be per-component. Services meant to be shared, like `Enrollments`, stay plain `@Service()`.

---

## Injection Tokens for Values That Aren't Classes

So far a class has been both the thing we inject and the key Angular looks it up by: `inject(Enrollments)`. Some dependencies aren't classes. A configuration object, a number, or a URL has no class to serve as its key, and a TypeScript interface can't be one either, because interfaces disappear when the code is compiled.

An **injection token** is a key for such a value:

```typescript
import { InjectionToken } from '@angular/core';

export interface CatalogConfig {
  term: string;
  maxSeatsPerEnrollment: number;
}

export const CATALOG_CONFIG = new InjectionToken<CatalogConfig>('catalog config');
```

*`catalog-config.ts`. A token for a configuration object, typed by an interface.*

The string is a description for error messages. The type parameter is what `inject()` will return.

We supply the value with a **provider object** in any `providers` array, usually the one in `app.config.ts`:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: CATALOG_CONFIG, useValue: { term: 'Spring 2027', maxSeatsPerEnrollment: 4 } },
  ],
};
```

*Registering a value for the token in the root injector.*

`provide` names the token and `useValue` gives the value. Then any class injects it like a service, fully typed:

```typescript
export class EnrollForm {
  private config = inject(CATALOG_CONFIG);
  protected maxSeats = this.config.maxSeatsPerEnrollment;
}
```

*Injecting the configuration. `config` is typed as `CatalogConfig`.*

A token can also carry a default, so it works without any provider:

```typescript
export const CURRENT_TERM = new InjectionToken<string>('current term', {
  factory: () => 'Spring 2027',
});
```

*A token with a factory. Angular calls it to create the root value the first time the token is injected.*

Why not just export a constant? Because a token is resolved through the injector hierarchy like any other dependency. A different `providers` entry can replace its value for one part of the tree, for a different build, or for a test, without the code that injects it changing. That's the same benefit DI gives classes, extended to plain values. The one rule is to import the token from a single file: two `new InjectionToken()` calls with the same description are still two different keys.

---

## Key Takeaways

- Injectors form a hierarchy following the component tree. `inject()` searches the component's own `providers`, then each ancestor's, then the root, and uses the first match.
- A service in a component's `providers` is created per component instance, shared with that component's descendants, and destroyed with the component.
- Listing a shared service in a component's `providers` silently creates a separate copy. Provide a service only where a new instance is wanted, and never put one in `imports`.
- `@Service({ autoProvided: false })` makes a service exist only where it's provided, so injecting it anywhere else is an `NG0201` error.
- An `InjectionToken` is a key for a value that isn't a class. Provide it with `{ provide, useValue }`, inject it with `inject()`, or give it a default with `factory`.
