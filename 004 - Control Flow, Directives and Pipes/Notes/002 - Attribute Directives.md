# Attribute Directives

Control flow decides which elements exist. The tools in these notes change how existing elements look and behave: **class and style bindings** for one element's appearance, and **attribute directives** for behavior we want to reuse across many elements.

---

## Class and Style Bindings

Property binding has two special forms for the most common visual changes.

### Class Bindings

`[class.name]` adds a CSS class when its expression is truthy and removes it when it's falsy:

```html
<li class="course" [class.full]="course.seatsLeft === 0">{{ course.title }}</li>
```

*The `full` class is applied only to courses with no seats left. The static `course` class is always there.*

```css
.full {
  color: gray;
  text-decoration: line-through;
}
```

*The stylesheet decides what "full" looks like; the binding decides which elements get it.*

The binding touches only the class it names, so it combines freely with a static `class` attribute and with other class bindings. This keeps styling in CSS, where it belongs, while the template states *when* each style applies.

To set several classes at once, bind `[class]` to an object. Each key is a class name, applied when its value is truthy:

```html
<li class="course" [class]="{ full: course.seatsLeft === 0, popular: course.seatsLeft <= 3 }">
```

*An object binding toggling two classes. The static `course` class is kept.*

### Style Bindings

`[style.property]` sets a single inline style:

```html
<p [style.color]="course.seatsLeft === 0 ? 'gray' : 'black'">{{ course.title }}</p>
<div class="bar" [style.width.px]="course.seatsLeft * 10"></div>
```

*Setting a color from an expression, and a width with a unit suffix: `.px` appends `px` to the number.*

A unit suffix such as `.px`, `.em` or `.%` lets us bind a plain number. Without one, the value must already include its unit, as in `'120px'`.

Prefer class bindings to style bindings. A class keeps the visual details in the stylesheet and gives the state a name; a style binding is the right tool when the value is genuinely computed, like a progress bar's width.

---

## Writing a Custom Attribute Directive

A **directive** is a class that adds behavior to an element it's placed on. An **attribute directive** is applied like an attribute: `<li appHighlight>`. Class bindings handle one element's appearance; a directive packages behavior we want on many different elements, written once.

We'll build one that highlights an element while the mouse is over it. The CLI generates the starting point:

```bash
ng generate directive highlight
```

*Generating a directive. This creates `highlight.ts`.*

```typescript
import { Directive } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
})
export class Highlight {}
```

*The generated directive: a class with a `@Directive` decorator and a selector.*

The selector `[appHighlight]` is a CSS **attribute selector**: the directive attaches to any element carrying an `appHighlight` attribute. Directive names use camelCase with a prefix, which keeps them visibly distinct from real HTML attributes.

### The `host` Property

The element a directive is attached to is its **host**. The `host` property in the decorator binds to that element, using the same syntax as a template:

```typescript
import { Directive, signal } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '[class.highlighted]': 'isHovered()',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)',
  },
})
export class Highlight {
  protected isHovered = signal(false);
}
```

*A directive that tracks hover state in a signal and toggles a class on its host element.*

Each key is a binding on the host, and each value is an expression evaluated against the directive:

- `'[class.highlighted]'` is a class binding, exactly like `[class.highlighted]` in a template.
- `'(mouseenter)'` and `'(mouseleave)'` are event bindings that update the signal.

The directive never touches the DOM directly. It holds state in a signal, and Angular keeps the host's class in sync with it, just as it does for a component's template.

### Using the Directive

Like a component, a directive must be listed in the `imports` of any component whose template uses it:

```typescript
@Component({
  imports: [Highlight],
  selector: 'app-course-list',
  templateUrl: './course-list.html',
  styleUrl: './course-list.css',
})
export class CourseList { … }
```

*Importing the directive so the course list's template can use it.*

```html
@for (course of courses(); track course.id) {
  <li appHighlight>{{ course.title }}</li>
}
```

*Every list item carries the directive. Each one gets its own `Highlight` instance and its own hover state.*

```css
.highlighted {
  background-color: lightyellow;
}
```

*The `highlighted` class lives in the stylesheet of the component that uses the directive.*

Hovering a course now highlights that row and no other. Without `Highlight` in `imports`, nothing errors: an unknown attribute is just an attribute, so the directive silently doesn't run.

### When to Write a Directive

Directives suit behavior that applies to many different elements and brings no markup of its own: highlighting, auto-focusing an input, a tooltip, restricting what can be typed into a field. If the behavior needs its own markup, it's a component.

---

## Components Are Directives With a Template

Components and directives feel similar because, to Angular, a component *is* a directive: one that also has a template. Both are classes with a decorator, both attach to elements by a selector, and both can bind to their host element. The difference is that a component renders its own DOM, while a directive modifies an element that someone else wrote.

```typescript
@Component({ selector: 'app-course-card', templateUrl: './course-card.html' })  // renders its own DOM
export class CourseCard {}

@Directive({ selector: '[appHighlight]' })                                     // changes an existing element
export class Highlight {}
```

*A component and a directive side by side. The template is the essential difference.*

This explains a few rules:

- **Both go in `imports`.** A template can use only the components and directives its component has imported.
- **Different selector styles.** Components usually use element selectors (`app-course-card` matches `<app-course-card>`); directives usually use attribute selectors (`[appHighlight]`), so they can attach to any element.
- **One component per element, many directives.** Only one thing can own an element's content, so an element can match at most one component. It can carry any number of directives, including on a component's own tag: `<app-course-card appHighlight>`.

---

> **In older code:** directives declare host bindings with the `@HostBinding` and `@HostListener` decorators on class members, as in `@HostListener('mouseenter') onEnter() { … }`, instead of the `host` property. Templates also use the `ngClass` and `ngStyle` directives, as in `[ngClass]="{ full: isFull }"`, which must be imported from `@angular/common` and do what `[class]` and `[style]` bindings now do without an import.

---

## Key Takeaways

- `[class.name]` toggles one class, and `[class]` with an object toggles several; both leave the element's other classes alone. Prefer classes to inline styles.
- `[style.property]` sets one inline style, with an optional unit suffix such as `.px`. Use it for values that are genuinely computed.
- An attribute directive is a class with `@Directive` and an attribute selector like `[appHighlight]`, used to give many elements the same behavior.
- The `host` property binds classes, properties and events on the directive's host element, with the same syntax as a template.
- A directive must be in the using component's `imports`. If it's missing, the attribute is ignored without an error.
- A component is a directive with a template. An element can match only one component but carry many directives.
