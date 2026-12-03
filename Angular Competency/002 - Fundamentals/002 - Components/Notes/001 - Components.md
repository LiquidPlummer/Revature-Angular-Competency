# Components

A **component** is a piece of UI plus the code that drives it. It's the unit Angular applications are built from — every visible thing on the screen belongs to one. A component bundles three concerns into one addressable thing: a **template** (what it looks like), a **class** (what data it has and what it does), and **styles** (how it's presented).

---

## The `@Component` Decorator

The decorator is what turns an ordinary class into something Angular can render:

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCard {
  name = 'Wireless Mouse';
  price = 24.99;
}
```

*A minimal component — the decorator supplies the metadata Angular needs, and the class holds the data the template displays.*

### `selector`

The selector is the element name that renders this component. With `selector: 'app-product-card'`, writing `<app-product-card></app-product-card>` in another component's template puts one here.

Selectors must be unique across the application — two components claiming the same selector is an error. The `app-` prefix exists for that reason, and to guarantee our tags never collide with real HTML elements (which never contain a hyphen) or with third-party components.

### `templateUrl` and `template`

`templateUrl` points at a separate HTML file. For very small components, `template` holds the markup inline:

```typescript
@Component({
  selector: 'app-badge',
  template: `<span class="badge">{{ label }}</span>`,
  styles: `.badge { padding: 2px 8px; border-radius: 4px; }`
})
export class Badge {
  label = 'New';
}
```

*An inline template and styles using backtick template literals — practical for components small enough to read at a glance.*

Use `templateUrl` unless the template is genuinely a line or two. Editors give better HTML support in a real `.html` file, and long inline templates bury the class.

### `styleUrl` and `styleUrls`

`styleUrl` takes one stylesheet; `styleUrls` takes an array of several. Older projects use `styleUrls: ['./x.css']` even for a single file — the singular form was added later, and both work.

---

## The `imports` Array

Here's the piece that trips up nearly everyone starting with modern Angular.

A component's template can only use components, directives, and pipes that the component has explicitly imported. Nothing is globally available. If `ProductList` wants to render `<app-product-card>`, it must say so:

```typescript
import { Component } from '@angular/core';
import { ProductCard } from '../product-card/product-card';

@Component({
  selector: 'app-product-list',
  imports: [ProductCard],
  templateUrl: './product-list.html'
})
export class ProductList { }
```

*Importing `ProductCard` so that this component's template is allowed to use the `<app-product-card>` tag.*

```html
<h2>Products</h2>
<app-product-card></app-product-card>
```

*The template using the imported component — this only renders because `ProductCard` is in the `imports` array.*

Note that two separate things are needed: the TypeScript `import` at the top of the file (so the symbol exists) *and* the entry in the `imports` array (so the template may use it). Editors auto-add the first and not always the second.

The same rule covers built-in Angular pieces. `[(ngModel)]` needs `FormsModule` imported. `<router-outlet>` needs `RouterOutlet`. `ngClass` needs `NgClass`. The one exception is Angular's built-in control flow (`@if`, `@for`, `@switch`), which is template syntax rather than a directive and needs no import at all.

### When It's Missing

Leave a component out of `imports` and the error looks like this:

```
NG8001: 'app-product-card' is not a known element:
1. If 'app-product-card' is an Angular component, then verify that it is
   included in the '@Component.imports' of this component.
```

*The error Angular reports when a template uses a tag the component hasn't imported.*

Angular's message is unusually helpful here, but the experience is still confusing the first time, because **the error points at the template while the fix is in the TypeScript file**. The template isn't wrong. The component's declaration of what its template may use is incomplete.

The same misdirection happens with directives, and there the failure is quieter. Using `[(ngModel)]` without importing `FormsModule` yields a "Can't bind to 'ngModel'" error — which reads like a typo in the binding, when the binding is fine.

**Rule of thumb: when a template error names something that plainly exists, check `imports` before checking the template.**

### Why Angular Works This Way

Older Angular declared components in an `NgModule`, and everything in that module could use everything else in it. Convenient, but it meant a component's dependencies weren't visible from the component — we had to find its module to know what its template could reference.

**Standalone components** (the default since Angular 19; available earlier) moved that declaration onto the component itself. The `imports` array is more typing, and in exchange every component states its own dependencies in one place. Build tooling benefits too: unused components are easier to identify and drop from the bundle.

In codebases predating this, components carry `standalone: true` explicitly — that flag became the default and is now redundant, so newer code omits it.

---

## The Class as the Template's Data Source

The template can reference anything on the component class that isn't `private`:

```typescript
export class ProductCard {
  name = 'Wireless Mouse';
  price = 24.99;
  protected inStock = true;
  private internalId = 'sku-4471';

  formattedPrice(): string {
    return `$${this.price.toFixed(2)}`;
  }
}
```

*A component class exposing properties and a method — the template may use `name`, `price`, `inStock`, and `formattedPrice()`, but not `internalId`.*

```html
<h3>{{ name }}</h3>
<p>{{ formattedPrice() }}</p>
<p>{{ inStock ? 'In stock' : 'Out of stock' }}</p>
```

*The template reading properties and calling a method on its component class — note that `this` is implied and never written.*

The relationship is one-directional and worth stating clearly: **the template reads from its own component class, and only its own**. It cannot reach into a parent, a child, or a sibling. Data crossing component boundaries goes through inputs and outputs, which is the next topic.

One caution that will matter more once we discuss change detection: methods called from a template run on *every* change detection cycle, which can be many times per second. `formattedPrice()` above is trivial and fine. A method that filters a large array or performs real computation does not belong in a binding — that work should be done once and stored, or expressed with a `computed()` signal.

---

## Nesting Components and the Component Tree

Components render other components, and the result is a tree:

```html
<app-header></app-header>

<main>
  <app-product-list></app-product-list>
</main>

<app-footer></app-footer>
```

*A root template composing three child components — this is how an Angular page is assembled.*

```
App
├── Header
├── ProductList
│   ├── ProductCard
│   └── ProductCard
└── Footer
```

*The resulting component tree, which mirrors the nesting in the templates.*

Angular creates a separate **instance** of the component class for every occurrence of its tag. Three `<app-product-card>` tags means three `ProductCard` objects, each with its own properties and its own state. This is why one card can be expanded while its neighbors are collapsed — they aren't sharing anything.

### Designing the Tree

Good component boundaries follow the same instincts as good functions:

- **One clear job each.** A component that renders a card shouldn't also fetch data and manage a modal.
- **Extract when reused.** The second time we copy markup, it should become a component.
- **Extract when it stops fitting on a screen.** A 300-line template is several components that haven't been separated yet.
- **Don't extract for its own sake.** A component that exists solely to hold three lines of markup used once adds indirection without benefit.

---

## View Encapsulation

Here's a genuinely useful thing Angular does for us. Styles in a component's stylesheet apply **only to that component's template**:

```css
h3 {
  color: navy;
  font-size: 1.2rem;
}
```

*A style rule in `product-card.css` — it affects `<h3>` elements in this component only, not `<h3>` elements anywhere else in the application.*

Written in a global stylesheet, `h3 { color: navy }` would hit every heading in the app. In a component stylesheet, it doesn't leak. That's **view encapsulation**.

### How It Works

Angular does this without the browser needing to support anything special. At build time it adds a unique attribute to each of the component's elements, and rewrites the CSS selectors to match:

```html
<h3 _ngcontent-abc-1>Wireless Mouse</h3>
```

*The rendered element, carrying a generated attribute that identifies which component wrote it.*

```css
h3[_ngcontent-abc-1] { color: navy; }
```

*What Angular actually emits — a generated attribute scopes the selector to this component's own elements.*

The attribute is generated per component, so no other component's elements can match. It's a mechanical trick, and it works reliably.

### Why It Matters

CSS is global by default, and in a large application that's a genuine liability: every class name is in one namespace shared by every developer and every dependency. Teams invent naming conventions like BEM specifically to avoid collisions.

Encapsulation removes the problem instead of managing it. We can call a class `.title` in twenty components and mean twenty different things. Nothing collides, and nothing needs coordinating.

### The Modes

Set via `encapsulation` in the decorator:

| Mode | Behavior |
|---|---|
| `Emulated` | The attribute-rewriting approach above. The default, and almost always right. |
| `ShadowDom` | Uses the browser's native Shadow DOM. Stronger isolation, and global styles won't reach in either. |
| `None` | No scoping at all — the styles become global. |

`None` deserves a warning. It doesn't mean "this component's styles are unscoped" — it means those rules are now global for the entire application, from the moment the component loads. It's occasionally the right tool for a deliberately global theme file, and otherwise a source of baffling bugs.

### What Encapsulation Doesn't Cover

Two limits to know:

- **Global styles still apply.** `styles.css` and CSS frameworks reach into components normally. Encapsulation stops component styles from leaking *out*, not global styles from coming *in*. That's what makes a design system usable.
- **Projected content keeps its original scope.** Content passed into a component with `<ng-content>` is styled by the component that *wrote* it, not the one displaying it. This surprises people, and it's covered in the Component Communication notes.

---

## Key Takeaways

- A component is a template, a class, and scoped styles, declared with the `@Component` decorator.
- `selector` is the tag name that renders the component; it must be unique, and the `app-` prefix avoids collisions.
- A template may only use components, directives, and pipes listed in that component's `imports` array — nothing is globally available.
- A missing `imports` entry produces a template error whose fix is in the TypeScript file. When a template error names something that clearly exists, check `imports` first.
- Angular's built-in control flow (`@if`, `@for`, `@switch`) is template syntax and needs no import; `ngClass`, `FormsModule`, and `RouterOutlet` do.
- A template reads only from its own component class, and only non-`private` members. Avoid expensive method calls in bindings — they run on every change detection cycle.
- Every occurrence of a component's tag creates a separate instance with its own state.
- View encapsulation scopes component CSS by rewriting selectors with a generated attribute, so class names never collide. Global styles still reach in, which is what makes design systems work.
