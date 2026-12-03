# Services & Dependency Injection

A **service** is a class that holds logic or state not tied to any particular piece of UI. **Dependency injection** is how components get hold of one. Together they answer a question components alone can't: where does shared logic live, and how does everything that needs it get the same copy?

---

## Separation of Concerns

A component's job is the screen — rendering data and responding to interaction. Anything else it does is something it has taken on that doesn't belong to it.

Consider a component doing everything:

```typescript
export class ProductList {
  products: Product[] = [];

  async ngOnInit() {
    const response = await fetch('https://api.example.com/products');
    const data = await response.json();
    this.products = data.filter((p: Product) => p.inStock);
  }
}
```

*A component fetching and filtering its own data — it works, and it has taken on responsibilities that will cause problems as the app grows.*

This runs. The trouble arrives with the second component that needs products.

**The URL is duplicated.** When the API moves, we search the codebase for it and hope we find every occurrence.

**The filtering rule is duplicated.** "In stock means `inStock === true`" now lives in several components, and when the rule changes — say it becomes `inStock && !discontinued` — each copy needs updating independently.

**Nothing is shared.** Two components fetching products make two HTTP requests for the same data and hold two separate copies, which can drift out of agreement.

**Testing requires a browser.** Testing the filtering means rendering a component and stubbing `fetch`. The logic can't be exercised on its own.

Moving all of it into a service fixes each of these at once:

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = 'https://api.example.com/products';

  getProducts() {
    return this.http.get<Product[]>(this.baseUrl);
  }

  getInStock() {
    return this.http.get<Product[]>(`${this.baseUrl}?inStock=true`);
  }
}
```

*A service owning the API location and the data access logic — one place to change the URL, and one definition of each query.*

```typescript
export class ProductList {
  private productService = inject(ProductService);
  products = signal<Product[]>([]);

  ngOnInit() {
    this.productService.getProducts()
      .subscribe(data => this.products.set(data));
  }
}
```

*The component reduced to its actual job — asking for data and putting it somewhere the template can read.*

### What Goes Where

| Belongs in a component | Belongs in a service |
|---|---|
| Data the template displays | HTTP calls and API URLs |
| Event handlers | Business rules and validation logic |
| Local UI state (a tab, a toggle) | State shared across components |
| Formatting for display | Caching |
| Which child components to render | Anything used by more than one component |

A useful test: **would this code still make sense if the UI were completely redesigned?** Fetching products would. Tracking which accordion panel is open would not. The first belongs in a service, the second in a component.

---

## `@Injectable` and the Root Singleton

The decorator makes a class available for injection:

```typescript
@Injectable({ providedIn: 'root' })
export class ProductService { }
```

*Registering a service with the application's root injector, making it available anywhere in the app.*

`providedIn: 'root'` does two things.

**It creates a singleton.** Angular constructs exactly one `ProductService` for the entire application. Every component that asks for it receives the same instance. That's what makes a service a viable place for shared state — not "a copy of the data" but "the data."

**It makes the service tree-shakable.** The service registers itself, rather than being listed in a module's providers. If nothing injects it, the build can drop it from the bundle entirely. A service nobody uses costs nothing.

The instance is created **lazily** — on first injection, not at startup. A service used only by an admin page isn't constructed for users who never visit it.

### Other Provider Scopes

`providedIn: 'root'` covers most needs. Two alternatives are worth knowing:

```typescript
@Component({
  selector: 'app-wizard',
  providers: [WizardStateService],
  templateUrl: './wizard.html'
})
export class Wizard { }
```

*Providing a service at the component level — this component and its children get their own instance, destroyed when the component is.*

Each instance of `Wizard` gets a private `WizardStateService`, and it's destroyed with the component. Useful when state belongs to one subtree and shouldn't outlive it, or when two instances of a feature must not share state.

Route-level providers sit between the two, scoping a service to a routed section of the app.

The mechanism underneath is a **hierarchy of injectors** mirroring the component tree. When a component asks for a service, Angular checks the component's own injector, then its parent's, and up to the root, using the first match. Practically: a service provided at a component overrides the root one for that subtree.

---

## `inject()`

The modern way to get a service:

```typescript
import { Component, inject } from '@angular/core';

export class ProductList {
  private productService = inject(ProductService);
  private router = inject(Router);
}
```

*Injecting services as field initializers — concise, fully typed, and the current convention.*

Constructor injection is the older form and remains fully supported:

```typescript
export class ProductList {
  constructor(private productService: ProductService) { }
}
```

*Constructor injection — the classic Angular pattern, still valid and still common in existing code.*

Both produce identical results. `inject()` is preferred in new code because it avoids long constructor signatures in components with several dependencies, works in contexts that have no constructor (functional route guards, interceptors), and composes into reusable helper functions.

### Where `inject()` Is Allowed

`inject()` only works in an **injection context**: a field initializer, a constructor, or a factory function Angular calls. Calling it from a method throws:

```typescript
export class ProductList {
  private service = inject(ProductService);      // fine

  loadData() {
    const other = inject(OtherService);          // Error — not an injection context
  }
}
```

*`inject()` must be called during construction, not later from a method.*

The reason is that Angular tracks which injector is active only while it's building something. By the time a method runs, there's no active context to resolve against. In practice this is barely a restriction — dependencies are known at construction.

### How Angular Resolves a Dependency

When a component asks for `ProductService`, Angular walks the injector hierarchy for a provider. Finding `providedIn: 'root'`, it either returns the existing instance or constructs one — recursively injecting whatever *that* service needs. `ProductService` needs `HttpClient`, so Angular resolves that first.

If no provider is found anywhere, we get:

```
NullInjectorError: No provider for HttpClient!
```

*The error when a requested dependency has no registered provider anywhere in the injector hierarchy.*

Almost always a missing `provide*()` call in `app.config.ts` — `provideHttpClient()` in this case. The import at the top of the file is not the same as a registered provider.

---

## Services as the Home for Shared State

Beyond wrapping HTTP, a service is where state that outlives or spans components lives. A cart is the standard example: the header shows a count, the cart page shows items, a product card adds to it. No single component can own that.

Signals make this straightforward:

```typescript
import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CartService {
  private items = signal<CartItem[]>([]);

  readonly cartItems = this.items.asReadonly();
  readonly itemCount = computed(() => this.items().reduce((n, i) => n + i.quantity, 0));
  readonly total = computed(() => this.items().reduce((sum, i) => sum + i.price * i.quantity, 0));

  add(product: Product) {
    this.items.update(list => {
      const existing = list.find(i => i.productId === product.id);
      if (existing) {
        return list.map(i =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...list, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  }

  remove(productId: number) {
    this.items.update(list => list.filter(i => i.productId !== productId));
  }

  clear() {
    this.items.set([]);
  }
}
```

*A cart service holding shared state — the signal is private, exposed read-only, with methods providing the only ways to change it.*

Any component can now read it, and every one sees the same data:

```typescript
export class CartBadge {
  private cart = inject(CartService);
  count = this.cart.itemCount;
}
```

*A component reading shared state — since `itemCount` is a computed signal, this badge updates whenever the cart changes anywhere in the app.*

```html
<span class="badge">{{ count() }}</span>
```

*Displaying the shared count — no input, no output, no coordination with whatever component modified the cart.*

Note what didn't happen: the product card that called `cart.add()` and this badge know nothing about each other. There's no chain of outputs passing the event up and inputs passing the count back down. Both talk to the service, and the signal handles the rest.

### The Encapsulation Pattern

The shape above is worth adopting deliberately:

- The writable signal is **private**. Nothing outside the service can call `set()` on it.
- The read-only view is public, via `asReadonly()` or a `computed()`.
- Changes go through **methods** that express intent — `add()`, `remove()`, `clear()`.

The payoff is the same as encapsulating any state. Every possible modification to the cart is a method on this class, so understanding how the cart can change means reading one file. Expose the writable signal and any of a hundred components might be setting it.

### When It's Not Enough

This pattern scales well — comfortably to most applications. Where it starts to strain is when many features share heavily interdependent state, when a reliable audit trail of changes is needed, or when undo/redo is a requirement. Those are the problems dedicated state management libraries like NgRx solve, and they're an Advanced topic. Signals in services is the right starting point, and moving beyond it should be a response to real pain rather than anticipation of it.

---

## Key Takeaways

- Components own the screen. Data access, business rules, and shared state belong in services.
- A useful test: would this code still make sense after a complete UI redesign? If yes, it's probably service logic.
- `@Injectable({ providedIn: 'root' })` creates one lazily-constructed, tree-shakable, application-wide instance.
- Component-level `providers` give a component and its children their own instance, destroyed with the component.
- `inject()` is the current way to obtain a dependency; constructor injection still works. Both must run in an injection context, not from a method.
- "No provider for X" means nothing registered a provider — usually a missing `provide*()` in `app.config.ts`, not a missing import.
- A root service holding signals is the standard way to share state across unrelated components, with no input/output chain.
- Keep the writable signal private, expose it read-only, and change it only through named methods.
