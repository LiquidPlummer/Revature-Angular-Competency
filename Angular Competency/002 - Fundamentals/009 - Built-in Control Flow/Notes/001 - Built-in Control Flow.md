# Built-in Control Flow

Since Angular 17, conditionals and loops in templates are written with `@if`, `@for`, and `@switch` — real template syntax rather than directives. This is the syntax new Angular code uses, and it's a genuine improvement over the structural directives it replaced.

---

## Why Angular Replaced the Structural Directives

`*ngIf` and `*ngFor` worked for a decade. The reasons for moving on are worth understanding, because they explain the design of what came next.

**They needed imports.** Using `*ngIf` meant importing `NgIf` or `CommonModule`. Forget it and the template fails with an error that points at the element rather than the missing import. For syntax this fundamental, that's a poor experience.

**The syntax was opaque.** `*ngFor="let item of items; trackBy: trackById"` is a microsyntax parsed by Angular and resembling nothing else in the language. The `*` hid an `<ng-template>` expansion that showed up in error messages we couldn't connect to code we'd written.

**No `else if`.** A three-way branch required nested `<ng-template>` blocks and reference variables:

```html
<div *ngIf="status === 'loading'; else checkError">Loading…</div>
<ng-template #checkError>
  <div *ngIf="status === 'error'; else showData">Something went wrong</div>
  <ng-template #showData>
    <div>{{ data }}</div>
  </ng-template>
</ng-template>
```

*A three-way conditional with the old syntax — the nesting obscures a simple piece of logic.*

**`trackBy` was optional.** `*ngFor` performed poorly without it, and because omitting it was legal and silent, it was omitted constantly.

**It couldn't be optimized well.** Because the directives were ordinary directives, the compiler had limited ability to reason about them.

The new syntax fixes all five. It's built into the template compiler, so nothing needs importing; it reads like the JavaScript it mirrors; `@else if` exists; `track` is mandatory; and the compiler generates more efficient code because it understands the constructs directly.

Here's the same three-way branch:

```html
@if (status === 'loading') {
  <div>Loading…</div>
} @else if (status === 'error') {
  <div>Something went wrong</div>
} @else {
  <div>{{ data }}</div>
}
```

*The same logic with built-in control flow — the structure is visible at a glance.*

---

## `@if` / `@else if` / `@else`

```html
@if (user()) {
  <p>Welcome back, {{ user()!.name }}</p>
} @else {
  <a routerLink="/login">Sign in</a>
}
```

*A conditional with a fallback branch — the syntax mirrors an `if`/`else` statement in TypeScript.*

Chain as many branches as needed:

```html
@if (score() >= 90) {
  <span class="grade-a">A</span>
} @else if (score() >= 80) {
  <span class="grade-b">B</span>
} @else if (score() >= 70) {
  <span class="grade-c">C</span>
} @else {
  <span class="grade-f">F</span>
}
```

*A multi-branch conditional — branches are evaluated top to bottom and the first match renders.*

Braces are required even for a single element, and `@else` must sit on the same line as the closing brace of the block before it.

Like `*ngIf`, this adds and removes elements. A false branch means those elements are not in the DOM and their components were never constructed.

### Aliasing With `as`

A useful convenience — bind the condition's value to a name inside the block:

```html
@if (user(); as currentUser) {
  <p>{{ currentUser.name }}</p>
  <p>{{ currentUser.email }}</p>
  <p>Member since {{ currentUser.joinedAt | date }}</p>
}
```

*Aliasing the checked value so the block can use it without repeated calls or null assertions.*

Two benefits. The signal is read once rather than on every reference, and `currentUser` is narrowed to a non-null type inside the block — so no `!` assertions and no repeated optional chaining.

This is especially good with the `async` pipe, where each use would otherwise create a separate subscription:

```html
@if (user$ | async; as user) {
  <p>{{ user.name }}</p>
}
```

*Aliasing an async pipe result — one subscription, and the unwrapped value is available throughout the block.*

---

## `@switch` / `@case` / `@default`

For branching on one value against several possibilities:

```html
@switch (order.status) {
  @case ('pending') {
    <span class="badge-yellow">Awaiting payment</span>
  }
  @case ('shipped') {
    <span class="badge-blue">On its way</span>
  }
  @case ('delivered') {
    <span class="badge-green">Delivered</span>
  }
  @default {
    <span class="badge-grey">Unknown status</span>
  }
}
```

*A switch matching one value against several cases, with a fallback for anything unmatched.*

Two differences from JavaScript's `switch`: there's no `break` and no fall-through — the matching case renders and nothing else — and `@default` is optional, though including it is good practice for unexpected values.

Comparison is strict equality (`===`). `@switch` is clearer than a chain of `@else if` when every branch tests the same value.

---

## `@for` and Why `track` Is Mandatory

```html
@for (product of products(); track product.id) {
  <app-product-card [product]="product"></app-product-card>
}
```

*A loop over a collection — `track` tells Angular how to identify each item across updates.*

The `track` expression is **required**. Omitting it is a compile error, and that's deliberate — it was the most common performance mistake in Angular templates.

### The Problem `track` Solves

When a list changes, Angular has to work out what to do with the DOM. Suppose we have five products and the list is re-fetched. Angular receives a new array of five objects. Are they the same five products, or five different ones?

Without an identity, Angular can't tell. New objects mean new references, so the safe assumption is that everything changed — destroy all five DOM subtrees and rebuild them.

That's expensive, and it's also *visibly* wrong. Rebuilt DOM elements lose their state: a focused input loses focus, a playing video restarts, an expanded row collapses, a CSS animation replays. Users see the list flicker on every refresh.

With `track product.id`, Angular can match old items to new ones by id. It then does the minimum: reuse the DOM for items that persisted, add nodes for new items, remove nodes for departed ones, and move nodes for reordered ones. State is preserved and the DOM barely changes.

For a long list re-rendering frequently, this is often the single largest performance difference in a component.

### Choosing a Track Expression

**A stable unique id is always the right answer** when one exists:

```html
@for (user of users(); track user.id) { … }
```

*Tracking by a database id — stable across refetches, so Angular can match items reliably.*

**Track the item itself** for immutable objects that are reused rather than recreated:

```html
@for (option of options(); track option) { … }
```

*Tracking by object reference — appropriate when the same object instances persist across renders.*

**Track by index** only for lists of primitives with no identity, and only when items aren't reordered or removed from the middle:

```html
@for (tag of tags(); track $index) { … }
```

*Tracking by index — acceptable for a simple list of strings, and wrong for anything reorderable.*

Index tracking is the fallback that quietly reintroduces the original problem. If item 0 is removed, every subsequent item shifts index, so Angular concludes every item changed and rebuilds them all. Worse, it may pair the wrong DOM node with the wrong data — which shows up as a checkbox that appears to tick the wrong row.

Duplicate track values are an error. Two items tracked as the same id makes the matching ambiguous, and Angular says so rather than guessing.

### Contextual Variables

`@for` exposes several useful values:

```html
@for (item of items(); track item.id; let i = $index, isFirst = $first) {
  <div [class.first]="isFirst">{{ i + 1 }}. {{ item.name }}</div>
}
```

*Aliasing loop context variables — `$index` and friends are available directly, and `let` gives them shorter names.*

| Variable | Value |
|---|---|
| `$index` | Zero-based position |
| `$first` | `true` for the first item |
| `$last` | `true` for the last item |
| `$even` | `true` when the index is even |
| `$odd` | `true` when the index is odd |
| `$count` | Total number of items |

They can be used directly without aliasing:

```html
@for (item of items(); track item.id) {
  <div [class.striped]="$odd">{{ $index + 1 }} of {{ $count }}</div>
}
```

*Using context variables directly — aliasing is only needed to avoid shadowing in nested loops.*

In nested loops, the inner `$index` shadows the outer one, so aliasing the outer with `let i = $index` is how we reach both.

---

## `@empty`

An `@empty` block renders when the collection has no items:

```html
@for (product of products(); track product.id) {
  <app-product-card [product]="product"></app-product-card>
} @empty {
  <div class="empty-state">
    <p>No products match your filters.</p>
    <button (click)="clearFilters()">Clear filters</button>
  </div>
}
```

*A loop with an empty state — Angular renders the `@empty` block when the collection is empty.*

Small feature, real improvement. The old approach paired an `*ngFor` with a separate `*ngIf="items.length === 0"`, which meant the condition was written separately from the loop and could drift out of sync with it. Here the empty case is attached to the loop it belongs to.

Empty states are also easy to forget, and a list that renders as blank space is a genuinely confusing UI. Having `@empty` sitting right there is a helpful nudge.

### Combining With Loading States

The everyday pattern for async data:

```html
@if (isLoading()) {
  <app-spinner></app-spinner>
} @else if (error()) {
  <p class="error">{{ error() }}</p>
} @else {
  @for (product of products(); track product.id) {
    <app-product-card [product]="product"></app-product-card>
  } @empty {
    <p>No products found.</p>
  }
}
```

*The four states of a data-driven list — loading, failed, empty, and populated — each handled explicitly.*

Worth internalizing as a template. Any list fed by an API has these four states, and the difference between an app that feels solid and one that feels broken is usually whether all four were handled.

---

## Migrating From the Old Syntax

Angular ships a schematic that converts an existing codebase:

```bash
ng generate @angular/core:control-flow
```

*Running the automated migration — it rewrites `*ngIf`, `*ngFor`, and `*ngSwitch` to the new syntax across the project.*

It handles the common cases well, including inferring `track` expressions where it can. Review the result — particularly the tracking choices, since a wrong guess there is a performance and correctness issue rather than a syntax one.

The old directives are not deprecated, and mixing both syntaxes in one project is legal. There's no urgency, only a clear direction.

---

## Key Takeaways

- `@if`, `@for`, and `@switch` are built-in template syntax, requiring no imports, and are what new Angular code uses.
- They replaced structural directives because those needed imports, used opaque microsyntax, lacked `else if`, made `trackBy` optional, and were harder to optimize.
- `@if` supports `@else if` and `@else` chains, and `; as name` aliases the checked value with non-null narrowing inside the block.
- `@switch` matches with `===`, has no fall-through and no `break`, and takes an optional `@default`.
- `track` in `@for` is mandatory. It lets Angular match items across updates, so it reuses DOM instead of rebuilding — preserving focus, scroll position, and animation state.
- Track by a stable unique id where one exists. Track by `$index` only for primitive lists that are never reordered, and expect problems otherwise.
- `@for` exposes `$index`, `$first`, `$last`, `$even`, `$odd`, and `$count`; alias with `let` in nested loops.
- `@empty` handles the zero-results case next to the loop it belongs to.
- Every async list has four states — loading, error, empty, populated — and all four deserve explicit handling.
- `ng generate @angular/core:control-flow` migrates an existing codebase; review its `track` choices.
