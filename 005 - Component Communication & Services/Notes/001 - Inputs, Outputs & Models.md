# Component Communication

Components are isolated by design — a template can only read its own class. That isolation is what makes components reusable, and it raises an obvious question: how do they exchange data?

Angular's answer is a single, consistent pattern: **data flows down, events flow up.**

---

## Unidirectional Data Flow

A parent passes data *down* to a child through an **input**. A child notifies its parent of something *up* through an **output**. The child never reaches upward to change the parent's data directly.

```
        ProductList  (owns the data)
             │
      data   │   ▲   event
      down   ▼   │   up
             │
        ProductCard  (displays it, reports interactions)
```

*The two directions of component communication — inputs carry data down, outputs carry events up.*

The discipline this enforces is worth the constraint. In any component tree, we can ask "who owns this data?" and get one answer: the component that declares it. When a value is wrong, the search is bounded — only its owner can have changed it. Without that rule, any component could modify any data it had a reference to, and tracking down an unexpected value means searching the entire tree.

There's a second benefit. A child that only receives data and emits events knows nothing about its parent, so it can be dropped into any parent that supplies the right input. That's what makes a component reusable rather than merely extracted.

---

## `@Input()` — Receiving Data

An input is a property the parent is allowed to set:

```typescript
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html'
})
export class ProductCard {
  @Input() product!: Product;
  @Input() showPrice = true;
}
```

*Declaring inputs with the `@Input()` decorator — `product` is required and asserted with `!`, while `showPrice` has a default.*

The parent sets them with property binding:

```html
<app-product-card [product]="selectedProduct" [showPrice]="false"></app-product-card>
```

*A parent passing values into a child's inputs — brackets make these expressions rather than literal strings.*

Without brackets, `showPrice="false"` passes the string `"false"`, which is truthy. This is the attribute-versus-property distinction again, and inputs are where it causes the most confusion.

### Required Inputs

Marking an input required makes Angular enforce it at build time:

```typescript
@Input({ required: true }) product!: Product;
```

*A required input — omitting it in a parent template is a compile error rather than a runtime surprise.*

Worth using for any input the component genuinely can't function without.

### Aliasing

An input can be exposed under a different name:

```typescript
@Input('productData') product!: Product;
```

*Aliasing an input so the template binding is `[productData]` while the class property stays `product`.*

Generally avoid this. It means the name in the template and the name in the class differ, which makes the component harder to search and read. It's occasionally justified when a public API name must stay stable while internals change.

### Inputs Are Set After Construction

This causes real bugs, so it's worth stating directly: **input values are not available in the constructor.** Angular constructs the component first, then assigns inputs.

```typescript
export class ProductCard {
  @Input() product!: Product;

  constructor() {
    console.log(this.product);    // undefined — always
  }

  ngOnInit() {
    console.log(this.product);    // the value the parent passed
  }
}
```

*Inputs are undefined during construction and populated by the time `ngOnInit` runs — which is why setup that depends on inputs belongs there.*

This is the main reason `ngOnInit` exists, and it comes up again in the Lifecycle notes.

---

## `@Output()` and `EventEmitter` — Notifying a Parent

An output is a channel the child uses to tell its parent something happened:

```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html'
})
export class ProductCard {
  @Input() product!: Product;
  @Output() addedToCart = new EventEmitter<Product>();

  onAddClick() {
    this.addedToCart.emit(this.product);
  }
}
```

*An output declared as an `EventEmitter` typed to what it carries, and emitted when the user clicks.*

```html
<button (click)="onAddClick()">Add to cart</button>
```

*The child's own template calling the method that emits — the child handles the DOM event and translates it into a meaningful application event.*

The parent listens with event binding:

```html
<app-product-card
  [product]="item"
  (addedToCart)="handleAdd($event)">
</app-product-card>
```

*The parent binding to the child's output — `$event` holds whatever the child passed to `emit()`.*

```typescript
handleAdd(product: Product) {
  this.cart.push(product);
}
```

*The parent's handler receiving the emitted product and updating its own data — the parent owns the cart and is the only thing that modifies it.*

Notice the shape. The child detected an interaction and announced it. The parent decided what it means. The child has no idea a cart exists.

### Naming Outputs

Name outputs for what *happened*, not what should happen next. `addedToCart`, `deleted`, `valueChanged` describe events. `updateCart`, `doDelete` describe commands, and a command implies the child knows what the parent will do — which defeats the point.

Also avoid the `on` prefix on the output name. `@Output() onDelete` binds as `(onDelete)`, which reads oddly and collides with native event conventions. Name the output `delete` and the handler `onDelete`.

### The Type Parameter

`EventEmitter<Product>` says this output carries a `Product`. The parent's handler gets a typed `$event` for free. For an output carrying no data, use `EventEmitter<void>` and call `emit()` with no argument.

---

## Signal-Based `input()` and `output()`

Newer Angular offers function-based alternatives to both decorators:

```typescript
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html'
})
export class ProductCard {
  product = input.required<Product>();
  showPrice = input(true);
  addedToCart = output<Product>();

  onAddClick() {
    this.addedToCart.emit(this.product());
  }
}
```

*The same component using signal-based inputs and outputs — `input()` returns a signal, so reading it means calling it.*

The parent's side is unchanged — same `[product]` and `(addedToCart)` bindings. What changes is inside the child: `product` is now a **signal**, read by calling it as a function, in the class and in the template alike:

```html
<h3>{{ product().name }}</h3>
```

*Reading a signal input in a template — the parentheses call the signal to get its current value.*

The advantages are real: `input.required<T>()` needs no `!` assertion, inputs can be used with `computed()`, and change detection can be finer-grained. Signals get their own notes next, where this will make more sense.

Both styles work, and mixing them in one component is legal but not advisable. Decorator-based inputs are still everywhere in existing code, and both are worth being able to read.

---

## Why a Child Shouldn't Mutate a Parent's Object

Here's where good intentions produce bad architecture.

When a parent passes an object, the child receives a **reference to the same object** — not a copy. So this compiles, runs, and appears to work:

```typescript
export class ProductCard {
  @Input() product!: Product;

  applyDiscount() {
    this.product.price = this.product.price * 0.9;    // don't do this
  }
}
```

*A child mutating an object it received from its parent — technically effective, and a genuine problem.*

The price changes. The screen updates. Nothing errors. And we've broken something anyway:

**Ownership becomes ambiguous.** The parent declared `products`, so a reader assumes the parent controls them. Now any of a dozen child components might be modifying them, and finding out which requires reading all of them.

**The parent isn't notified.** Its data changed and it has no idea. Any logic that should follow a price change — recalculating a total, marking the form dirty, saving — simply doesn't run.

**The child becomes non-reusable.** It now assumes the object is mutable and that mutating it is acceptable. Give it a frozen object, or one derived from a shared cache, and it breaks in a way its signature never suggested.

**Change detection can miss it.** Under `OnPush` — an optimization we'll meet later — Angular compares object *references*. Mutating a property leaves the reference identical, so Angular may not notice at all. This produces the stale-screen bug from the Intro notes, and it's especially confusing because the code "obviously" works.

### The Correct Shape

Emit an event and let the owner make the change:

```typescript
// Child
@Input() product!: Product;
@Output() discountRequested = new EventEmitter<Product>();

applyDiscount() {
  this.discountRequested.emit(this.product);
}
```

*The child requesting a change instead of making one — it reports intent and stops there.*

```typescript
// Parent
onDiscountRequested(product: Product) {
  this.products = this.products.map(p =>
    p.id === product.id ? { ...p, price: p.price * 0.9 } : p
  );
}
```

*The parent — the data's owner — performing the update, producing new objects rather than mutating existing ones.*

More code, and worth it. The change happens in exactly one place, that place is the data's owner, and the new array and new object give change detection an unambiguous signal.

### Reading Is Fine

To be clear about the boundary: children read inputs constantly, and that's the entire point. The rule is about *writing*. Read freely, and treat inputs as read-only.

Arrays deserve one extra note. `push()`, `splice()`, and `sort()` mutate in place. `map()`, `filter()`, and spreading produce new arrays. Prefer the latter when updating data that other components observe.

---

## Content Projection with `<ng-content>`

Inputs pass *data*. Sometimes a parent needs to pass *markup* — and that's **content projection**.

Consider a card component that should wrap arbitrary content. An input can't do it; we'd be passing HTML as a string, which Angular escapes for good reason. Instead, the child marks a slot:

```html
<div class="card">
  <div class="card-body">
    <ng-content></ng-content>
  </div>
</div>
```

*A component template with `<ng-content>` marking where content from the parent should be inserted.*

The parent writes markup between the component's tags:

```html
<app-card>
  <h2>Monthly Report</h2>
  <p>Revenue is up 12%.</p>
  <app-chart [data]="revenue"></app-chart>
</app-card>
```

*The parent supplying content that gets projected into the card's `<ng-content>` slot.*

Everything between `<app-card>` and `</app-card>` is rendered where `<ng-content>` sits. The card supplies structure and styling; the parent supplies content. Neither knows much about the other.

### Multiple Slots

Several slots are distinguished by CSS selector:

```html
<div class="card">
  <header><ng-content select="[card-title]"></ng-content></header>
  <div class="card-body"><ng-content></ng-content></div>
  <footer><ng-content select="[card-actions]"></ng-content></footer>
</div>
```

*A component with three projection slots — two selected by attribute, and one unnamed slot that catches everything else.*

```html
<app-card>
  <h2 card-title>Monthly Report</h2>
  <p>Revenue is up 12%.</p>
  <button card-actions>Export</button>
</app-card>
```

*The parent marking which content goes to which slot with matching attributes.*

The `select` attribute accepts any CSS selector — an attribute like `[card-title]`, a class like `.footer`, or an element name. Content matching nothing goes to the unnamed `<ng-content>`, and if there isn't one, it's discarded silently.

### Two Things That Surprise People

**Projected content is styled by the parent.** Content written in the parent's template belongs to the parent's view encapsulation, even though it displays inside the child. The card's stylesheet mostly can't style it. This follows from how encapsulation works — the generated attribute comes from the component that *wrote* the markup — but it's rarely what people expect the first time.

**Projected content is created whether or not it's displayed.** If `<ng-content>` sits inside an `@if` that's false, the parent's expressions still evaluate and its components are still constructed. Content projection controls *where* content goes, not *whether* it's created.

### When to Project

Use an input for data — a title string, a list of products. Use projection for structure the parent should control — the contents of a modal, a card's body, the cells of a table row. The test: if the parent needs to decide what elements appear, project. If it only needs to supply values, use an input.

---

## Key Takeaways

- Data flows down through inputs; events flow up through outputs. This is Angular's one communication pattern, and following it keeps data ownership traceable.
- `@Input()` declares a property the parent may set with `[property]` binding. Use `{ required: true }` for inputs the component can't work without.
- Inputs are `undefined` in the constructor and available by `ngOnInit` — that gap is why `ngOnInit` exists.
- `@Output()` plus `EventEmitter<T>` sends events up; the parent receives the payload as `$event`. Name outputs for what happened, not what should happen.
- `input()` and `output()` are the signal-based equivalents. Signal inputs are read by calling them, need no `!` assertion, and work with `computed()`.
- A child receives a reference to a parent's object, not a copy. Mutating it obscures ownership, skips the parent's logic, and can be missed entirely by `OnPush` change detection. Emit an event instead and let the owner update.
- Prefer non-mutating array operations (`map`, `filter`, spread) over `push` and `splice` for data other components observe.
- `<ng-content>` projects markup from parent to child. Use `select` for multiple slots.
- Projected content keeps the parent's style scope and is constructed even when the slot isn't rendered.
