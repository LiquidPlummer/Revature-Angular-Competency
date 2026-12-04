# Dependency Injection

Components shouldn't do everything themselves. Logging, pricing rules, talking to a server: that kind of logic belongs in a **service**, a class with no template that components (and other services) use. **Dependency injection (DI)** is how they get hold of one: instead of creating the service, a class asks for it, and Angular hands it over.

---

## Receiving Dependencies Instead of Creating Them

Here's a component that creates what it needs:

```typescript
export class CourseCard {
  private logger = new Logger();

  constructor() {
    this.logger.log('CourseCard created');
  }
}
```

*A component constructing its own logger. It works, and it ties the component to one specific way of building that logger.*

This runs. The trouble shows up as the app grows:

- **Every component gets its own copy.** Ten components make ten loggers. If the logger should count messages or batch them, each copy counts and batches separately.
- **The component must know how to build it.** If `Logger` later needs settings (a log level, a destination), every `new Logger()` in the codebase has to change to supply them.
- **It can't be swapped.** A test that wants a silent fake logger, or a production build that wants a different one, has no way in. `new Logger()` always means that exact class.

Dependency injection reverses the arrangement. The component declares *what* it needs and leaves *how to provide it* to Angular:

```typescript
import { Component, inject } from '@angular/core';
import { Logger } from '../logger';

@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.html'
})
export class CourseCard {
  private logger = inject(Logger);

  constructor() {
    this.logger.log('CourseCard created');
  }
}
```

*The same component receiving its logger through `inject()`. It no longer knows or cares how a `Logger` is built.*

Now every component that asks for `Logger` gets the same instance, construction details live in one place, and a test can tell Angular to supply a fake instead. The component is simpler, too: its code is about the card, not about building loggers.

---

## `@Service()`: Classes Angular Creates and Shares

`ng generate service` creates a service class:

```bash
ng g s logger
```

```typescript
import { Service } from '@angular/core';

@Service()
export class Logger {
  log(message: string) {
    console.log(`[app] ${message}`);
  }
}
```

*`logger.ts`. The CLI generated the decorated class; we added the `log()` method.*

The **`@Service()`** decorator tells Angular three things about this class:

- **Angular may create it.** Any class in the app can ask for a `Logger` without anything else being registered.
- **There's exactly one.** Angular creates a single `Logger` for the whole application, and every class that asks gets that same instance. A class with one shared instance is a **singleton**.
- **It's created on first use.** Nothing is built at startup; the instance is made the first time something asks for it. A service that nothing ever injects is never created, and the build can leave it out of the bundle entirely.

This unit's services are **stateless**: they do work but hold no data that changes. A logger, a price calculator, a formatter. Services that hold shared data, and the reasons to give a component its own copy of a service, come in the Component Communication and Services unit.

---

## `inject()`

`inject()` asks Angular for a dependency and returns it, fully typed:

```typescript
export class CourseCard {
  private logger = inject(Logger);
  private pricing = inject(Pricing);
}
```

*Injecting two services as field initializers, the standard place for `inject()`.*

Services use `inject()` for their own dependencies in exactly the same way. A `@Service()` class gets its dependencies *only* through `inject()`: giving it constructor parameters is a build error (`NG2028: @Service class cannot use constructor dependency injection`).

### Where `inject()` Can Be Called

`inject()` works only in an **injection context**: while Angular is creating the object. In practice that means a field initializer or the constructor. Calling it later, from an ordinary method, throws:

```typescript
export class CourseCard {
  private logger = inject(Logger);          // fine: field initializer

  showDetails() {
    const pricing = inject(Pricing);         // NG0203: not an injection context
  }
}
```

*`inject()` must run while the object is being constructed, not later from a method.*

The error reads `NG0203: … inject() function must be called from an injection context such as a constructor, a factory function, a field initializer…`. The reason is that Angular only knows which injector to resolve against while it's building something. Once construction finishes, there's no active context. In practice this barely restricts us: a class's dependencies are known when it's created, so we inject them all up front and use them from any method.

---

## How Angular Resolves a Dependency

The object that creates and hands out dependencies is an **injector**. `bootstrapApplication()` creates the application's **root injector** at startup, and every `@Service()` class is available from it. When a class calls `inject(X)`, Angular:

1. Looks for a **provider** for `X`: a registration saying how to create it. `@Service()` registers the class as its own provider.
2. If an instance already exists, returns it.
3. Otherwise creates one, first resolving that class's own `inject()` calls the same way.

Step 3 is recursive. Suppose `Pricing` logs its calculations:

```typescript
@Service()
export class Pricing {
  private logger = inject(Logger);

  discounted(amount: number, percent: number): number {
    const result = amount * (1 - percent / 100);
    this.logger.log(`Discounted ${amount} by ${percent}% to ${result}`);
    return result;
  }
}
```

*A service that depends on another service. Asking for `Pricing` makes Angular create a `Logger` first, if one doesn't exist yet.*

```typescript
export class CourseCard {
  private pricing = inject(Pricing);
  protected tuition = this.pricing.discounted(1200, 10);
}
```

*A component using `Pricing`. It doesn't know `Pricing` needs a `Logger`; Angular works that out.*

The component asked for one thing; Angular built the whole chain. That's the real convenience of DI: no class has to know what its dependencies depend on.

If Angular can't find a provider anywhere, it throws `NG0201: No provider found for …`. A class without `@Service()` produces it.

---

## The `providers` Array, Revisited

The CLI unit's `app.config.ts` registers framework features with `provide*()` functions:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};
```

*The application configuration. Each `provide*()` call adds providers to the root injector.*

With DI in view, this is easier to read. **`providers` is the list of registrations for the root injector**, the same injector our `@Service()` classes live in. Angular's own services are registered there the same way ours are: `Router` is declared with `@Service()` too, so any component can `inject(Router)` whatever this array says. What a `provide*()` call adds is **configuration** that only the app can supply. `provideRouter(routes)` gives the router this app's routes; without it, the router exists but knows no pages. In the HttpClient unit, `provideHttpClient()` will configure `HttpClient` the same way.

Our own `@Service()` classes need no entry here, because there's nothing about them for the app to configure.

> **In older code:** services are declared with `@Injectable({ providedIn: 'root' })` instead of `@Service()`, and dependencies often arrive as constructor parameters, as in `constructor(private logger: Logger) {}`. Both are still supported and mean the same thing: an app-wide singleton, and a dependency Angular supplies.

---

## Key Takeaways

- A class that receives its dependencies, rather than creating them, shares instances, keeps construction details in one place, and can be given a substitute.
- `@Service()` marks a class Angular may create. It's a singleton, created on first use and left out of the bundle if nothing injects it.
- `inject()` returns a dependency, and must be called in an injection context: a field initializer or the constructor, never a later method. `@Service()` classes use only `inject()`.
- Angular resolves a dependency by finding its provider in the root injector, reusing the existing instance or creating one, and resolving that class's own dependencies first.
- The `providers` array in `app.config.ts` registers framework features in the same root injector. "No provider found for X" means nothing registered X.
