# Pipes

A **pipe** transforms a value for display, inside the template, using the `|` character:

```html
<p>{{ price | currency }}</p>
<p>{{ createdAt | date:'mediumDate' }}</p>
<p>{{ name | uppercase }}</p>
```

*Pipes formatting a number as currency, a date as readable text, and a string as uppercase.*

The value on the left is passed to the pipe, and the pipe's return value is what renders.

---

## Where the Transformation Happens

The important word in that definition is **display**. A pipe changes what the user sees; it never changes the underlying data.

```typescript
export class Product {
  price = 24.5;
}
```

*A component holding a price as a plain number.*

```html
<p>{{ price | currency }}</p>    <!-- renders $24.50 -->
<p>{{ price }}</p>               <!-- renders 24.5 -->
```

*The same property rendered with and without a pipe — the underlying value is untouched.*

This separation is the whole point. `price` stays a number, so arithmetic works, comparisons work, and sending it to an API sends a number. The formatted string exists only in the rendered output.

The alternative — formatting in the class and storing the result — is what pipes save us from. Storing `"$24.50"` means we can no longer do arithmetic on it, and we've committed to one currency and one locale at the moment the value was created.

Which gives a clear rule: **use a pipe when the transformation is purely presentational.** Currency symbols, date formats, truncation, capitalization. If the transformed value needs to be used in logic, it belongs in the class.

---

## Common Built-in Pipes

Angular's built-ins live in `@angular/common`, and the ones below need no import — they're available in any template.

### `date`

```html
{{ order.placedAt | date }}                    <!-- Sep 8, 2026 -->
{{ order.placedAt | date:'short' }}            <!-- 9/8/26, 2:30 PM -->
{{ order.placedAt | date:'fullDate' }}         <!-- Tuesday, September 8, 2026 -->
{{ order.placedAt | date:'dd/MM/yyyy' }}       <!-- 08/09/2026 -->
{{ order.placedAt | date:'HH:mm:ss' }}         <!-- 14:30:00 -->
```

*Date formatting with named presets and custom format strings.*

It accepts a `Date`, a timestamp number, or an ISO 8601 string — which matters, because dates arriving as JSON are strings, and the pipe handles them without conversion.

### `currency`

```html
{{ price | currency }}                          <!-- $1,234.50 -->
{{ price | currency:'EUR' }}                    <!-- €1,234.50 -->
{{ price | currency:'GBP':'code' }}             <!-- GBP1,234.50 -->
{{ price | currency:'USD':'symbol':'1.0-0' }}   <!-- $1,235 -->
```

*Currency formatting — the parameters control the currency code, how the symbol is displayed, and the digit precision.*

That third parameter is a **digits format string**, `minIntegerDigits.minFractionDigits-maxFractionDigits`. It also works with `decimal` and `percent`:

```html
{{ 0.8567 | percent:'1.0-1' }}     <!-- 85.7% -->
{{ 1234.5678 | number:'1.2-2' }}   <!-- 1,234.57 -->
```

*Percentage and decimal formatting with explicit digit control.*

### Text Pipes

```html
{{ name | uppercase }}      <!-- ADA LOVELACE -->
{{ name | lowercase }}      <!-- ada lovelace -->
{{ name | titlecase }}      <!-- Ada Lovelace -->
```

*Case transformation pipes — `titlecase` capitalizes the first letter of each word.*

### `json`

```html
<pre>{{ product | json }}</pre>
```

*Rendering an object as formatted JSON — a debugging tool, not something to ship.*

Purely for debugging, and very useful for it. When a template shows `[object Object]` or a binding isn't behaving, `| json` shows exactly what's there.

### `slice`

```html
{{ description | slice:0:100 }}…
@for (item of items | slice:0:5; track item.id) { … }
```

*Slicing a string or an array with the same semantics as JavaScript's `slice`.*

### `async`

The one that does something structurally different — it subscribes to an Observable or Promise and renders its latest value:

```html
<p>{{ user$ | async | json }}</p>

@if (products$ | async; as products) {
  @for (p of products; track p.id) { … }
}
```

*The `async` pipe unwrapping an Observable in the template — it also unsubscribes automatically when the component is destroyed.*

Its real value is the automatic unsubscribe, which prevents a common category of memory leak. It gets a full treatment in the HTTP & Async Data notes.

---

## Parameters and Chaining

Parameters follow the pipe name after a colon:

```html
{{ value | pipeName:param1:param2 }}
```

*The general form for passing parameters — each is separated by its own colon.*

Parameters are template expressions, so they can be dynamic:

```html
{{ price | currency:selectedCurrency() }}
{{ date | date:userPreferredFormat }}
```

*Passing parameters from component state, so formatting can respond to user preferences.*

### Chaining

Pipes chain left to right, each receiving the previous one's output:

```html
{{ product.name | slice:0:20 | uppercase }}
{{ order.placedAt | date:'fullDate' | uppercase }}
```

*Chained pipes — the value flows through each transformation in sequence.*

Order matters, and getting it wrong is a common slip. `{{ price | currency | slice:0:5 }}` slices the formatted string; `{{ price | slice:0:5 | currency }}` tries to slice a number and fails.

### Precedence

Pipes bind loosely, which trips people up:

```html
{{ a + b | currency }}       <!-- (a + b) | currency  — probably intended -->
{{ isActive ? x : y | date }}  <!-- ambiguous — parenthesize it -->
{{ (isActive ? x : y) | date }}
```

*Pipe precedence — parentheses make the intent explicit when a pipe follows a complex expression.*

When in doubt, parenthesize.

---

## Writing a Custom Pipe

A pipe is a class with `@Pipe` that implements `PipeTransform`:

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate'
})
export class Truncate implements PipeTransform {
  transform(value: string, limit = 50, suffix = '…'): string {
    if (!value) return '';
    return value.length <= limit ? value : value.slice(0, limit).trimEnd() + suffix;
  }
}
```

*A custom pipe that shortens long text — the first parameter is the piped value, and the rest come from the template.*

```typescript
@Component({
  selector: 'app-product-card',
  imports: [Truncate],
  templateUrl: './product-card.html'
})
export class ProductCard { }
```

*Importing the custom pipe so the template may use it — the same `imports` rule as components and directives.*

```html
<p>{{ product.description | truncate }}</p>
<p>{{ product.description | truncate:100 }}</p>
<p>{{ product.description | truncate:100:' [more]' }}</p>
```

*Using the pipe with defaults and with explicit parameters.*

The pieces:

- **`name`** is what appears in templates. It must be unique across the app; conventionally camelCase with no prefix.
- **`transform()`** is required by the `PipeTransform` interface. Its first parameter is the piped value; subsequent parameters are the ones passed after colons.
- **Return type** is what renders. Typing it precisely helps, since Angular type-checks templates.

Generate one with `ng g p truncate`.

### Handling Bad Input

Pipes receive whatever the template holds, including `null` and `undefined` while data is loading. The guard in the example above matters:

```typescript
transform(value: string | null | undefined, limit = 50): string {
  if (!value) return '';
  …
}
```

*Guarding against null and undefined — a pipe that throws on missing data breaks the entire template render.*

An exception thrown in a pipe fails the whole binding, so defensive handling here is worth the two lines.

---

## Pure vs. Impure Pipes

This is where pipes get performance-sensitive, and it's the part worth reading carefully.

### Pure Pipes

Pipes are **pure** by default. A pure pipe re-runs only when its input value changes by reference:

```typescript
@Pipe({ name: 'truncate' })              // pure — the default
```

*A pure pipe — Angular caches the result and recalculates only when the input reference changes.*

Angular caches the result. Change detection may run hundreds of times, and as long as the input is the same value, `transform()` runs once. That caching is what makes pipes cheaper than calling a method from a template — a method has no such caching and re-runs every cycle.

The catch is that "changes by reference" is exactly the rule from the signals and component communication notes. **Mutating an object or array doesn't change its reference, so a pure pipe won't re-run:**

```typescript
this.items.push(newItem);      // a pipe on `items` will NOT re-run
this.items = [...this.items, newItem];   // it will
```

*Why mutation is a problem for pure pipes — a new array is what signals the pipe to recalculate.*

This is the same discipline signals require, which is convenient: code written to work well with signals works well with pure pipes automatically.

### Impure Pipes

Setting `pure: false` makes a pipe re-run on **every change detection cycle**:

```typescript
@Pipe({
  name: 'filterActive',
  pure: false
})
export class FilterActive implements PipeTransform {
  transform(items: Item[]): Item[] {
    return items.filter(i => i.isActive);
  }
}
```

*An impure pipe that re-runs constantly — this is almost always the wrong solution to the problem it appears to solve.*

The temptation is obvious. A filter pipe that doesn't update when the array is mutated seems broken, and `pure: false` fixes it. What it actually does is run this filter on every change detection cycle — on every keystroke, every mouse move, every timer tick, potentially hundreds of times per second, allocating a new array each time.

On a list of ten items nobody notices. On a list of a thousand, in a component that's checked frequently, this is exactly the kind of thing that makes an application feel sluggish for reasons nobody can locate.

### What to Do Instead

Filtering and sorting in a template is the underlying mistake, and pipes aren't the right tool for it. The alternatives, in order of preference:

**A `computed()` signal** — lazy, cached, recalculated precisely when its dependencies change:

```typescript
items = signal<Item[]>([]);
activeItems = computed(() => this.items().filter(i => i.isActive));
```

*The right way to derive a filtered list — cached, and recalculated only when `items` actually changes.*

```html
@for (item of activeItems(); track item.id) { … }
```

*Rendering the derived list — no pipe, no recalculation on unrelated change detection cycles.*

**Immutable updates plus a pure pipe** — if a pipe genuinely suits the case, replacing arrays instead of mutating them keeps it pure and correct.

**Filter at the source** — the best option for large datasets. Let the server return the filtered data rather than fetching everything and discarding most of it.

`async` is itself an impure pipe, and legitimately so — it must check for new emitted values on every cycle, and it's tightly optimized for that. It's the exception that proves the rule.

### Quick Guidance

| Situation | Use |
|---|---|
| Formatting a single value | A pure pipe |
| Deriving a list (filter, sort, group) | `computed()` |
| Unwrapping an Observable | `async` |
| Writing `pure: false` | Reconsider — there's usually a better answer |

---

## Key Takeaways

- A pipe transforms a value for display only. The underlying data is unchanged, which keeps it usable in logic and API calls.
- Built-ins from `@angular/common` — `date`, `currency`, `number`, `percent`, `uppercase`, `titlecase`, `json`, `slice`, `async` — need no import.
- `json` is a debugging tool worth reaching for whenever a binding looks wrong.
- Parameters follow colons and can be dynamic expressions. Pipes chain left to right, and order matters.
- Pipes bind loosely — parenthesize when a pipe follows a complex expression.
- A custom pipe is a class with `@Pipe` implementing `PipeTransform`, and must be listed in a component's `imports`. Guard against `null` input.
- Pure pipes are cached and re-run only when the input reference changes — which is why mutating an array won't update them.
- Impure pipes re-run on every change detection cycle. Reach for `computed()` instead; `async` is the rare legitimate exception.
