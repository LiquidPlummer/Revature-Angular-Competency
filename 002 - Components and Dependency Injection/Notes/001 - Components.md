# Components

A **component** is a piece of UI plus the code that drives it, and it's the unit Angular applications are built from. Everything visible on the screen belongs to one. A component bundles four things into one addressable piece: a **class** (what data it has and what it does), a **template** (what it looks like), **styles** (how it's presented), and a **selector** (the tag that places it on the page).

---

## Anatomy of a Component

```bash
ng g c course-card
```

*Generating a component. The CLI creates a folder with everything the component needs.*

```
course-card/
├── course-card.ts        the class: data and behavior
├── course-card.html      the template: structure
├── course-card.css       the styles, scoped to this component
└── course-card.spec.ts   the unit tests
```

*The files of one component, grouped in one folder so everything a piece of UI needs lives together.*

The class file is where the parts meet:

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.html',
  styleUrl: './course-card.css'
})
export class CourseCard {
  title = 'Angular Foundations';
  instructor = 'Dana Reyes';
}
```

*A minimal component. The decorator supplies the metadata Angular needs, and the class holds the data the template displays.*

The `@Component` decorator is what makes `CourseCard` a component rather than an ordinary class:

- **`selector`** is the element name that renders this component. Writing `<app-course-card />` in another component's template puts one there. Selectors must be unique across the application, and the `app-` prefix keeps our tags from colliding with real HTML elements (which never contain a hyphen) or with third-party components.
- **`templateUrl`** points at the template file.
- **`styleUrl`** points at the stylesheet.

### The Class Is the Template's Data Source

The template displays the class's properties with double curly braces:

```html
<h3>{{ title }}</h3>
<p>Taught by {{ instructor }}</p>
```

*`course-card.html` displaying two properties of its component class. `this` is implied and never written.*

This is **interpolation**, the simplest form of **data binding**. The relationship runs one way: **a template reads from its own component class, and only its own.** It can't reach into a parent, a child, or a sibling, and it can't read `private` members.

### Responding to a Click

A template can also call the class. Parentheses around an event name run a method when that event happens:

```html
<p>{{ seatsLeft }} seats left</p>
<button (click)="takeSeat()">Take a seat</button>
```

```typescript
export class CourseCard {
  seatsLeft = 12;

  takeSeat() {
    this.seatsLeft = this.seatsLeft - 1;
  }
}
```

*An **event binding**. Clicking the button calls `takeSeat()`, and the paragraph shows the new count.*

Compare that with the hand-written DOM code from the CLI and Hello World unit. There, after changing a variable, we had to find the element and set its text ourselves. Here the method changes only the property, and Angular updates the paragraph because the template says it displays `seatsLeft`.

That's all we need for now: `{{ }}` shows a property, and `( )` calls a method. The Signals and Data Binding unit covers every kind of binding, and exactly how Angular knows when to update the screen.

---

## Inline vs. External Templates and Styles

For very small components, the template and styles can live inside the class file instead:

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

*An inline template and inline styles, written as backtick strings. `template` and `styles` replace `templateUrl` and `styleUrl`.*

`ng g c badge --inline-template --inline-style` generates a component this way. Use external files unless the template is genuinely a line or two: editors give better HTML and CSS support in real files, and long inline templates bury the class.

---

## Standalone Components and the `imports` Array

Every component the CLI generates is **standalone**: it declares its own dependencies rather than relying on a shared container. That declaration is the `imports` array, and it's the piece that trips up nearly everyone starting with Angular.

A component's template can use only the components (and, later, directives and pipes) that the component has explicitly imported. Nothing is globally available. If `CourseList` wants to render `<app-course-card>`, it must say so:

```typescript
import { Component } from '@angular/core';
import { CourseCard } from '../course-card/course-card';

@Component({
  selector: 'app-course-list',
  imports: [CourseCard],
  templateUrl: './course-list.html'
})
export class CourseList { }
```

*Importing `CourseCard` so that this component's template is allowed to use the `<app-course-card>` tag.*

Two separate things are needed: the TypeScript `import` at the top of the file (so the symbol exists) **and** the entry in the `imports` array (so the template may use it). Editors usually add the first automatically, and not always the second.

Leave a component out of `imports` and the build fails:

```
NG8001: 'app-course-card' is not a known element:
1. If 'app-course-card' is an Angular component, then verify that it is
   included in the '@Component.imports' of this component.
```

*The error when a template uses a tag its component hasn't imported.*

The error points at the template, but **the fix is in the TypeScript file**. The template isn't wrong; the component's list of what its template may use is incomplete. A good rule of thumb: when a template error names something that plainly exists, check `imports` before checking the template.

The payoff for the extra typing is that every component states its dependencies in one place, visible from the component itself. Build tooling benefits too: a component nothing imports is easy to identify and leave out of the bundle.

---

## Composing Components by Nesting Selectors

Components render other components, and the result is a tree:

```html
<app-header />

<main>
  <app-course-list />
</main>
```

*A root template composing two child components. This is how an Angular page is assembled.*

```
App
├── Header
└── CourseList
    ├── CourseCard
    └── CourseCard
```

*The resulting component tree, which mirrors the nesting in the templates.*

Angular creates a separate **instance** of the component class for every occurrence of its tag. Two `<app-course-card />` tags means two `CourseCard` objects, each with its own properties and its own state.

Good component boundaries follow the same instincts as good functions:

- **One clear job each.** A component that renders a card shouldn't also manage a modal.
- **Extract when reused.** The second time we copy markup, it should become a component.
- **Extract when it stops fitting on a screen.** A 300-line template is several components that haven't been separated yet.
- **Don't extract for its own sake.** A component holding three lines of markup used once adds indirection without benefit.

---

## Style Encapsulation

Styles in a component's stylesheet apply **only to that component's template**:

```css
h3 {
  color: navy;
}
```

*A rule in `course-card.css`. It affects `<h3>` elements in this component only, not `<h3>` elements anywhere else in the application.*

Written in the global `styles.css`, `h3 { color: navy }` would hit every heading in the app. In a component stylesheet, it doesn't leak. That's **view encapsulation**.

### How It Works

At build time, Angular adds a generated attribute to each of the component's elements and rewrites the component's CSS selectors to require it:

```html
<h3 _ngcontent-ng-c1458995696>Angular Foundations</h3>
```

```css
h3[_ngcontent-ng-c1458995696] { color: navy; }
```

*The rendered element and the rewritten rule. The attribute is unique to the component, so no other component's elements can match.*

### Why It Matters

CSS is global by default, and in a large application that's a genuine liability: every class name shares one namespace with every developer and every dependency. Encapsulation removes the problem instead of managing it. We can call a class `.title` in twenty components and mean twenty different things.

Two limits are worth knowing:

- **Global styles still apply.** `styles.css` and CSS frameworks reach into components normally. Encapsulation stops component styles from leaking *out*, not global styles from coming *in*, which is what lets a site-wide design system work.
- **The `encapsulation` option can switch it off.** Setting `encapsulation: ViewEncapsulation.None` in the decorator doesn't make the component's styles "unscoped"; it makes them global for the entire application from the moment the component loads. It's occasionally the right tool and otherwise a source of baffling bugs.

---

## Key Takeaways

- A component is a class, a template, scoped styles, and a selector, declared with the `@Component` decorator and generated as one folder.
- A template reads only from its own component class. It displays properties with `{{ }}` interpolation and calls methods with event bindings such as `(click)`.
- Templates and styles can be inline (`template`, `styles`) for tiny components; external files suit everything else.
- Components are standalone: a template may use only what its component lists in `imports`. A missing entry produces an error in the template whose fix is in the TypeScript file.
- Nesting selectors composes components into a tree, and every tag creates a separate instance.
- View encapsulation scopes component CSS by rewriting selectors with a generated attribute, so class names never collide. Global styles still reach in.
