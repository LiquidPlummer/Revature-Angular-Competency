# Routing & Navigation

A single-page application still needs multiple pages from the user's perspective — distinct URLs, working back and forward buttons, links people can bookmark and share. The **Angular Router** provides all of that without the browser ever reloading.

---

## Client-Side Routing vs. Server Round-Trips

In a traditional site, clicking a link means: browser sends a request, server responds with HTML, browser discards the current page and paints the new one. Every navigation costs a round trip, and everything in memory is lost.

**Client-side routing** keeps navigation inside the browser:

1. The user clicks a link.
2. The router intercepts the click and prevents the browser's default navigation.
3. It matches the new URL against the route configuration.
4. It destroys the old component and creates the new one.
5. It updates the address bar with the History API.

No request, no page reload, no flash. Only the changed portion of the page is rebuilt, and application state — a logged-in user, a populated cart, a cache of data — survives intact.

The URL still changes and behaves normally. Back and forward work, the URL can be copied and shared, and reloading the page lands on the same view. That last point requires a small piece of server configuration, covered in the Building notes.

The tradeoff is the familiar one. The first load is heavier because the whole application arrives at once. Every navigation afterward is nearly instant.

---

## The Routes Array

Routes map URL paths to components:

```typescript
import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { ProductList } from './features/products/product-list/product-list';
import { ProductDetail } from './features/products/product-detail/product-detail';
import { NotFound } from './features/not-found/not-found';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'products', component: ProductList },
  { path: 'products/:id', component: ProductDetail },
  { path: 'about', component: About },
  { path: '**', component: NotFound }
];
```

*The route configuration — each entry maps a URL path to the component that should render for it.*

Paths are written **without a leading slash**. `path: 'products'` matches `/products`.

Routes are matched **in order, first match wins**. This is why `**` must be last: it matches everything, so any route after it is unreachable.

Register the array in `app.config.ts`:

```typescript
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)]
};
```

*Enabling routing for the application — without this, `<router-outlet>` and `routerLink` don't work.*

### `<router-outlet>`

The outlet marks where the routed component renders:

```typescript
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html'
})
export class App { }
```

*Importing the router directives the template needs — `RouterOutlet` for the outlet, `RouterLink` for links.*

```html
<app-header></app-header>

<nav>
  <a routerLink="/">Home</a>
  <a routerLink="/products">Products</a>
  <a routerLink="/about">About</a>
</nav>

<main>
  <router-outlet></router-outlet>
</main>

<app-footer></app-footer>
```

*A layout with a persistent header, nav, and footer — only the content inside `<router-outlet>` changes on navigation.*

The header, nav, and footer are rendered once and stay put. Navigation swaps only what's inside the outlet, which is why client-side routing feels fast — most of the page never moves.

Note that the routed component is inserted **as a sibling after** the `<router-outlet>` element, not inside it. This occasionally matters for CSS.

---

## `routerLink` vs. `href`

Both create links, and only one of them is right:

```html
<a href="/products">Products</a>          <!-- full page reload — wrong -->
<a routerLink="/products">Products</a>    <!-- client-side navigation — right -->
```

*The difference between a plain link and a router link — `href` reloads the entire application.*

An `href` is a real browser navigation. The browser discards the page, re-downloads the app, and starts from scratch. The user sees a white flash, the app restarts, and everything in memory is gone. It "works," which is why the mistake survives review — it's just slow and it drops all state.

`routerLink` lets the router intercept the click and handle it in the browser.

### Dynamic Links

With brackets, `routerLink` takes an array of URL segments:

```html
<a [routerLink]="['/products', product.id]">View</a>
<a [routerLink]="['/users', userId, 'orders']">Orders</a>
```

*Building a link from parts — the array form handles encoding and avoids manual string concatenation.*

The array form is preferable to `[routerLink]="'/products/' + product.id"` because the router encodes each segment properly.

Query parameters and fragments have their own bindings:

```html
<a [routerLink]="['/products']"
   [queryParams]="{ category: 'laptops', sort: 'price' }"
   fragment="results">Laptops</a>
```

*Adding query parameters and a fragment — this produces `/products?category=laptops&sort=price#results`.*

### `routerLinkActive`

Adds a class when a link's route is active — how nav highlighting is done:

```html
<a routerLink="/products"
   routerLinkActive="active"
   [routerLinkActiveOptions]="{ exact: false }">Products</a>

<a routerLink="/" routerLinkActive="active"
   [routerLinkActiveOptions]="{ exact: true }">Home</a>
```

*Applying an active class to the current route's link — `exact: true` is needed on the home link.*

The `exact` option matters for `/`. Without it, the home link stays highlighted on every page, because every path starts with `/`.

### When `href` Is Correct

For links leaving the application — external sites, a file download, a `mailto:` — `href` is right. Those genuinely are browser navigations.

---

## Route Parameters and `ActivatedRoute`

A colon marks a **route parameter**:

```typescript
{ path: 'products/:id', component: ProductDetail }
```

*A parameterized route — `:id` matches any single segment, so `/products/42` and `/products/abc` both match.*

`ActivatedRoute` provides access to the matched parameters. The simplest approach requires no injection at all — **component input binding** maps parameters directly to inputs:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding())
  ]
};
```

*Enabling component input binding so route parameters are delivered as component inputs.*

```typescript
export class ProductDetail {
  id = input.required<string>();

  private productService = inject(ProductService);
  product = signal<Product | null>(null);

  constructor() {
    effect(() => {
      this.productService.getById(Number(this.id()))
        .subscribe(p => this.product.set(p));
    });
  }
}
```

*Receiving a route parameter as a signal input — the input name must match the parameter name in the route path.*

Cleanest option when available: no router injection, no subscription, and the parameter is a signal that composes with everything else.

### Reading Parameters Directly

Without input binding, inject `ActivatedRoute`:

```typescript
import { ActivatedRoute } from '@angular/router';

export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);

  product = signal<Product | null>(null);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      this.productService.getById(id).subscribe(p => this.product.set(p));
    });
  }
}
```

*Subscribing to `paramMap` so the component reloads whenever the parameter changes.*

**Subscribe to `paramMap` rather than reading it once.** This is the classic routing bug: reading `this.route.snapshot.paramMap.get('id')` works on first load and then silently fails. Navigating from `/products/1` to `/products/2` reuses the same component instance rather than recreating it — `ngOnInit` doesn't run again, and the page keeps showing product 1.

The snapshot form is fine only when the route can't change without the component being destroyed:

```typescript
const id = this.route.snapshot.paramMap.get('id');
```

*Reading a parameter once — safe only if navigating to the same route with a different parameter is impossible.*

### Query Parameters

```typescript
this.route.queryParamMap.subscribe(params => {
  const category = params.get('category') ?? 'all';
  const page = Number(params.get('page') ?? 1);
});
```

*Reading query parameters — the same subscription pattern as route parameters.*

Query parameters suit optional, non-identifying data: filters, sorting, pagination. Putting them in the URL means a filtered view can be bookmarked and shared, which is usually worth doing.

Everything from a URL is a **string**. `Number()` conversions are needed, and `?active=false` is the string `"false"`, which is truthy.

---

## Programmatic Navigation

Navigating from code — after a successful save, after login, or on a timeout — uses the `Router` service:

```typescript
import { Router } from '@angular/router';

export class ProductForm {
  private router = inject(Router);

  onSave(product: Product) {
    this.productService.create(product).subscribe({
      next: created => this.router.navigate(['/products', created.id]),
      error: () => this.showError()
    });
  }

  onCancel() {
    this.router.navigate(['/products']);
  }
}
```

*Navigating after an operation completes — `navigate()` takes the same array of segments as `routerLink`.*

Options mirror the link bindings:

```typescript
this.router.navigate(['/products'], {
  queryParams: { category: 'laptops' },
  fragment: 'results'
});

this.router.navigate(['../'], { relativeTo: this.route });

this.router.navigateByUrl('/products/42?ref=email');
```

*Navigation with query parameters, relative navigation, and navigating by a complete URL string.*

`navigate()` returns a Promise resolving to `true` if navigation succeeded, or `false` if a guard blocked it — which matters when code should only run after a navigation completes.

### `routerLink` or `Router`?

**Use `routerLink` for anything the user clicks.** It renders a real `<a>` with a working `href`, so middle-click, right-click → open in new tab, and screen readers all behave correctly. A `<div (click)="navigate()">` looks the same and breaks all three.

**Use `Router.navigate()` when navigation follows logic** — after a save, a login, a redirect.

---

## Wildcard and Redirect Routes

### Redirects

```typescript
{ path: '', redirectTo: '/products', pathMatch: 'full' },
{ path: 'home', redirectTo: '/products', pathMatch: 'full' }
```

*Redirect routes — `pathMatch: 'full'` is required on the empty path.*

`pathMatch: 'full'` is not optional here. The default is `'prefix'`, and every URL has the empty string as a prefix — so `{ path: '', redirectTo: '/products' }` without it redirects *everything* to `/products`, including `/about`. This produces an app where no link works, and the cause isn't obvious.

**Empty-path redirect means `pathMatch: 'full'`.**

### Wildcards

`**` matches any URL that no earlier route matched:

```typescript
{ path: '**', component: NotFound }
```

*A catch-all route rendering a not-found page for any unmatched URL.*

It must be **last**. Placed earlier, it swallows every route below it.

Without a wildcard, an unmatched URL renders nothing at all — the outlet stays empty and the user sees the layout with a blank body, which reads as a broken app rather than a missing page.

A redirect works too:

```typescript
{ path: '**', redirectTo: '/' }
```

*Redirecting unmatched URLs home instead of showing a not-found page — simpler, and less informative.*

A real 404 page is generally better: it tells the user what happened rather than silently relocating them.

### A Complete Configuration

```typescript
export const routes: Routes = [
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  { path: 'products', component: ProductList },
  { path: 'products/new', component: ProductForm },
  { path: 'products/:id', component: ProductDetail },
  { path: 'products/:id/edit', component: ProductForm },
  { path: 'about', component: About },
  { path: '**', component: NotFound }
];
```

*A full route configuration — order matters, with the most specific routes first and the wildcard last.*

Note `products/new` comes before `products/:id`. Reversed, `:id` would match `new` and the detail page would try to load a product with id `"new"`.

### Child Routes

Nested routes render into a nested `<router-outlet>`:

```typescript
{
  path: 'admin',
  component: AdminLayout,
  children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: Dashboard },
    { path: 'users', component: UserList }
  ]
}
```

*Child routes — `AdminLayout` renders with its own `<router-outlet>` that hosts the child components.*

`AdminLayout` renders for every `/admin/*` URL, providing a persistent sidebar, and its outlet holds the child. This is how sectioned layouts are built, and it's also where lazy loading fits — an Advanced topic that lets a section's code download only when first visited.

---

## Key Takeaways

- Client-side routing swaps components in the browser instead of requesting new pages, so navigation is fast and application state survives.
- Routes map paths to components, are matched in order with first match winning, and are registered with `provideRouter(routes)`.
- Paths have no leading slash. `<router-outlet>` marks where the routed component renders; everything around it persists.
- Use `routerLink`, never `href`, for internal links — `href` reloads the whole application and discards all state.
- `routerLink` with an array builds dynamic URLs safely; `routerLinkActive` handles nav highlighting, and needs `exact: true` on the home link.
- Route parameters use `:name`. Component input binding (`withComponentInputBinding()`) delivers them as signal inputs — the cleanest approach.
- When reading parameters via `ActivatedRoute`, **subscribe to `paramMap`** rather than using `snapshot`. Angular reuses the component instance across parameter changes, so `ngOnInit` doesn't re-run.
- All URL values are strings; convert explicitly.
- `Router.navigate()` is for navigation driven by logic. Keep `routerLink` for anything clickable so links behave like links.
- Empty-path redirects require `pathMatch: 'full'`, or they capture every URL.
- `**` must be last, and a real not-found page beats a blank outlet.
