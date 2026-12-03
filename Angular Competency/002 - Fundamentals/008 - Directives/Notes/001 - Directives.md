# Directives

A **directive** is a class that adds behavior to an existing element. Where a component brings its own template and renders a piece of UI, a directive attaches to markup that's already there and changes what it does.

---

## Components Are Directives With a Template

This isn't a piece of trivia — it explains why the two feel so similar.

Internally, Angular treats components as a specialization of directives. Both are classes with metadata, both attach to elements via a selector, both get lifecycle hooks, both can receive inputs and emit outputs. The one difference is that a component has a template and owns the DOM it renders, while a directive has no template and modifies an element someone else wrote.

```typescript
@Component({ selector: 'app-card', template: '…' })    // renders its own DOM
export class Card { }

@Directive({ selector: '[appHighlight]' })             // modifies an existing element
export class Highlight { }
```

*A component and a directive side by side — the presence of a template is the essential difference.*

Which explains a few things that would otherwise seem arbitrary:

- **Both go in `imports`.** A template can only use directives the component has imported, exactly as with components.
- **Both use the same binding syntax.** `[appHighlight]="color"` is an input, no different from a component input.
- **One element, one component, many directives.** A card can be a component and simultaneously carry a highlight directive, a tooltip directive, and `ngClass`. Only one component can claim an element, because only one thing can own its DOM.

### Selector Conventions

Component selectors are element names: `app-card` → `<app-card>`.

Directive selectors are usually **attribute selectors**, written in square brackets: `[appHighlight]` → `<p appHighlight>`. That's what lets a directive attach to any element. Directives use camelCase attribute names with a prefix — `appHighlight`, not `app-highlight` — which distinguishes them at a glance from native HTML attributes.

---

## `ngClass` and `ngStyle`

The two built-in attribute directives we'll use most. Both take an object and apply it to the element.

### `ngClass`

```typescript
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-task',
  imports: [NgClass],
  templateUrl: './task.html'
})
export class Task {
  isComplete = signal(false);
  priority = signal<'low' | 'high'>('low');
}
```

*Importing `NgClass` so the template may use it — like any directive, it must be listed in `imports`.*

```html
<div [ngClass]="{
  'complete': isComplete(),
  'urgent': priority() === 'high',
  'task-row': true
}">…</div>
```

*Applying multiple conditional classes at once — each key is a class name, applied when its value is truthy.*

`ngClass` also accepts a string of class names or an array of them, though the object form is the one worth remembering.

### `ngStyle`

```html
<div [ngStyle]="{
  'width.px': progress(),
  'background-color': barColor(),
  'opacity': isActive() ? 1 : 0.5
}">…</div>
```

*Applying several inline styles at once, with `.px` appending the unit to a numeric value.*

### When to Use the Simpler Forms

Angular's plain class and style bindings do the same job for single values, without an import:

```html
<div [class.complete]="isComplete()" [style.width.px]="progress()">…</div>
```

*Native Angular class and style bindings — no directive import needed, and clearer for one or two conditions.*

The rule of thumb: use `[class.x]` and `[style.x]` for one or two conditions, and reach for `ngClass`/`ngStyle` when several are being set together or the set itself is dynamic. Many codebases never use `ngClass` at all, and that's a perfectly reasonable position.

---

## Writing a Custom Attribute Directive

Custom directives are how we package behavior that applies across many elements. Here's a complete one:

```typescript
import { Directive, ElementRef, inject, input } from '@angular/core';

@Directive({
  selector: '[appHighlight]'
})
export class Highlight {
  private el = inject(ElementRef<HTMLElement>);

  color = input('yellow', { alias: 'appHighlight' });

  constructor() {
    this.el.nativeElement.style.transition = 'background-color 150ms';
  }
}
```

*A directive injecting a reference to its host element and applying a style to it directly.*

**`ElementRef`** is the directive's handle on the element it's attached to. `nativeElement` is the actual DOM element, so anything the DOM API allows is available.

To use it:

```html
<p appHighlight>Default yellow</p>
<p [appHighlight]="'lightblue'">Custom colour</p>
```

*Applying the directive with its default value and with an explicit one — the alias lets the selector attribute double as the input.*

### Host Bindings and Listeners

Reaching into the DOM through `ElementRef` works, and there's a better way for most cases. The `host` property in the metadata binds properties and events declaratively:

```typescript
import { Directive, input, signal } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '[style.background-color]': 'isHovered() ? color() : "transparent"',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)'
  }
})
export class Highlight {
  color = input('yellow', { alias: 'appHighlight' });
  protected isHovered = signal(false);
}
```

*The same directive using host bindings — `[…]` binds a property on the host element, `(…)` listens for an event on it.*

Note the syntax is identical to template binding, just pointed at the host element instead of a child. The equivalent decorators `@HostBinding` and `@HostListener` do the same thing and appear throughout existing code:

```typescript
export class Highlight {
  @HostBinding('style.background-color') background = 'transparent';

  @HostListener('mouseenter') onEnter() {
    this.background = 'yellow';
  }
}
```

*The decorator form of host bindings and listeners — equivalent to the `host` object, and common in older codebases.*

Prefer host bindings over direct `ElementRef` manipulation. Angular manages the updates, it works with change detection, and it stays compatible with server-side rendering, where `nativeElement` may not be a real DOM element.

### When to Write One

Directives suit cross-cutting behavior that isn't tied to any particular UI:

- Auto-focusing an input on render
- A tooltip that any element can carry
- Click-outside detection for dropdowns and modals
- Restricting an input to numeric characters
- Lazy-loading an image when it scrolls into view

The signal that a directive is the right tool: we want this behavior on *many different elements*, and it doesn't come with its own markup. If it needs markup, it's a component.

---

## Structural Directives

**Structural directives** change the structure of the DOM — adding and removing elements rather than modifying them. They're marked with an asterisk:

```html
<div *ngIf="isVisible">Only here when isVisible is true</div>
<li *ngFor="let item of items">{{ item.name }}</li>
```

*The legacy structural directives — `*ngIf` conditionally includes an element, and `*ngFor` repeats one per item.*

The key word is *structure*. `*ngIf="false"` doesn't hide the element with CSS — the element is not in the DOM at all, and its component is never constructed. That's a real distinction with real consequences: a component inside a false `*ngIf` doesn't run `ngOnInit`, doesn't fetch data, and doesn't consume memory.

### What the Asterisk Actually Means

The `*` is syntactic sugar. Angular expands it into an `<ng-template>`:

```html
<!-- What we write -->
<div *ngIf="isVisible">Content</div>

<!-- What Angular expands it to -->
<ng-template [ngIf]="isVisible">
  <div>Content</div>
</ng-template>
```

*The desugared form of a structural directive — the content is wrapped in a template that the directive renders or discards.*

`<ng-template>` is a block of markup Angular holds but doesn't render. The structural directive decides whether and how many times to stamp it into the DOM. That's the whole mechanism, and it explains a rule that otherwise looks arbitrary: **only one structural directive per element.** Two asterisks on one element would mean two competing wrappers, so it's an error, and the fix is to nest them.

### Why They've Been Replaced

Structural directives worked well for years, and had persistent problems:

- The `*` syntax is unique to Angular and doesn't read like anything else in HTML or the language.
- The desugaring is invisible, so error messages reference `ng-template` elements we never wrote.
- No `else if`, so a three-way choice meant nested templates and `ng-template` references.
- They require imports (`NgIf`, `NgFor`, or `CommonModule`), and forgetting one produces a confusing error.
- Type narrowing inside them was imperfect, and `*ngFor` needed a separate `trackBy` function to perform well — which was optional, so it was routinely omitted.

Angular 17 introduced **built-in control flow** — `@if`, `@for`, `@switch` — as template syntax rather than directives. That's the next topic, and it's what new code should use. `*ngIf` and `*ngFor` still work and are still everywhere in existing projects, so both are worth knowing.

### Writing Custom Structural Directives

Possible, and uncommon enough to leave for later. The ingredients are `TemplateRef` (the markup to stamp out) and `ViewContainerRef` (where to put it), and with the built-in control flow covering the common cases, the need is rare.

---

## Key Takeaways

- A directive adds behavior to an existing element; a component renders its own template. Internally, a component is a directive with a template.
- One component per element, but any number of directives.
- Directives use attribute selectors in brackets — `[appHighlight]` — with a camelCase prefixed name, and must be listed in `imports` like any other template dependency.
- `ngClass` and `ngStyle` apply several conditional classes or styles from an object. For one or two, plain `[class.x]` and `[style.x]` bindings are simpler and need no import.
- Custom directives get their element through `ElementRef`, but host bindings (`host` metadata, or `@HostBinding`/`@HostListener`) are the better tool — Angular manages them and they survive server-side rendering.
- Write a directive when behavior should apply to many different elements and brings no markup of its own.
- Structural directives add and remove elements. `*ngIf="false"` means the element and its component don't exist, not that they're hidden.
- The `*` desugars into an `<ng-template>` wrapper, which is why only one structural directive is allowed per element.
- `@if`, `@for`, and `@switch` have replaced the structural directives in new code. The old forms still work and remain common.
