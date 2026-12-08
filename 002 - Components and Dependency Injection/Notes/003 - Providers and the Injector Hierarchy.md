# Providers and the Injector Hierarchy

Dependency injection has two halves. One class asks for a dependency with `inject()`. Something else has to have told Angular how to create that dependency in the first place. So far `@Service()` has quietly done that second job for us. These notes look at it directly: what a provider is, the places one can be registered, and how Angular decides which one to use.

---

## Providing and Injecting

An **injector** is the object that creates dependencies and hands them out. A **provider** is a registration in an injector that says how to create one particular dependency. The two halves of DI line up with them:

- **Providing** registers a dependency with an injector, ahead of time.
- **Injecting** asks an injector for it, with `inject()`, when a class is created.

Every `inject()` call needs a matching provider somewhere. When there isn't one, Angular throws `NG0201: No provider found for …`. That error always means the providing half is missing, never the injecting half.

---

## Where a Provider Can Live

There are three places to register a provider, and each one answers the question "how many instances, and shared by whom?" differently.

### `@Service()`: The Class Provides Itself

```typescript
@Service()
export class Logger {
  log(message: string) {
    console.log(`[app] ${message}`);
  }
}
```

*A service that registers its own provider in the root injector.*

`@Service()` registers the class with the **root injector**, the one `bootstrapApplication()` creates for the whole application. Every class that injects `Logger` gets the same instance, created the first time anything asks. Because the registration lives on the class itself, a service that nothing injects can be left out of the build entirely. This is the default for our own services, and the one we'll use almost everywhere.

### The `providers` Array in `app.config.ts`

The CLI unit's `app.config.ts` registers framework features with `provide*()` functions:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};
```

*The application configuration. Each `provide*()` call adds providers to the root injector.*

**This array is the root injector's list of registrations**, the same injector our `@Service()` classes live in. Angular's own services are already available there: `Router` is declared with `@Service()` too, so any component can `inject(Router)` whatever this array says. What a `provide*()` call adds is **configuration** that only the app can supply. `provideRouter(routes)` gives the router this app's routes; without it, the router exists but knows no pages. In the HttpClient unit, `provideHttpClient()` configures `HttpClient` the same way.

Our own `@Service()` classes need no entry here, because there's nothing about them for the app to configure.

### A Component's `providers`

A component can register providers too:

```typescript
@Component({
  selector: 'app-search-pane',
  providers: [SearchState],
  templateUrl: './search-pane.html',
})
export class SearchPane {
  private state = inject(SearchState);
}
```

*A component-level provider. This component gets an injector of its own, which can create its own `SearchState`.*

A service listed in a component's `providers` is created once per instance of that component, shared with the component's descendants, and destroyed along with it. A `@Service()` class with no such entry is shared app-wide. That's useful for state that belongs to one part of the screen; the Component Communication and Services unit puts it to work.

---

## The Injector Hierarchy

Because components can have injectors of their own, the injectors form a **hierarchy** that follows the component tree, with the root injector at the top. When a component calls `inject(X)`, Angular searches upward and uses the first provider it finds:

1. The component's own `providers`.
2. Its parent's, then its grandparent's, and so on up the tree.
3. The root injector, where `@Service()` classes and the `providers` from `app.config.ts` live.

If the search reaches the top without finding a provider, Angular throws `NG0201`.

```
root injector        Logger (one for the app)
└── App
    ├── SearchPane         providers: [SearchState]  → its own SearchState
    │   └── SearchBox      inject(SearchState)       → finds SearchPane's
    └── SearchPane         providers: [SearchState]  → another SearchState
        └── SearchBox      inject(SearchState)       → finds this one's
```

*Each `SearchPane` provides its own `SearchState`, and each `SearchBox` finds the nearest one above it. Every component still shares the root `Logger`.*

---

## The Trap: Providing a Service "To Make It Available"

Because a component's `providers` *creates* an instance, adding a service there has a side effect that's easy to miss. Suppose someone isn't sure a component can reach `Logger`, and lists it "to be safe":

```typescript
@Component({
  selector: 'app-featured',
  providers: [Logger],      // a new Logger, just for this component
  templateUrl: './featured.html',
})
export class Featured {
  private logger = inject(Logger);
}
```

*A well-meant provider that quietly creates a second `Logger`.*

Everything builds and runs, but `Featured` and its descendants now use a private `Logger` while the rest of the app uses the root one. For a logger that hardly matters. For a service holding data that components are meant to share, the components silently stop agreeing, and nothing errors.

The rule: **list a service in `providers` only when we want a new instance there.** A `@Service()` class is already available everywhere. And services never go in `imports`, which is only for components, directives and pipes; listing one there fails with `NG2012: Component imports must be standalone components, directives, pipes, or must be NgModules`.

> **In older code:** services are often declared with a bare `@Injectable()` and registered in a `providers` array, as in `providers: [Logger]`, either in the application's configuration (or an NgModule) for one shared instance, or in a component for a copy per instance. Read it the same way: the decorator makes the class injectable, and the `providers` entry decides where instances come from.

---

## Key Takeaways

- A **provider** registers how to create a dependency in an **injector**; `inject()` asks for it. `NG0201` means the providing half is missing.
- `@Service()` provides a class in the root injector: one shared instance, created on first use, and left out of the build if nothing injects it.
- The `providers` array in `app.config.ts` is the root injector's registration list, where `provide*()` functions configure framework services.
- A service in a component's `providers` is created per component instance, shared with that component's descendants, and destroyed with it.
- `inject()` searches the component's own providers, then each ancestor's, then the root, and uses the first match.
- List a service in `providers` only when a new instance is wanted, and never put one in `imports`.
