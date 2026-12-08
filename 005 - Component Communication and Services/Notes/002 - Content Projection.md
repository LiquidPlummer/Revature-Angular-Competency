# Content Projection

Inputs pass values down to a child, and outputs pass events back up. Sometimes, though, a parent needs to hand a child something bigger than a value: a whole block of **markup**. A card should supply only the *frame* (its border, padding and header bar) and let whoever uses it decide what goes inside. Passing markup into a component this way is **content projection**.

---

## `<ng-content>`

The child component marks a slot with `<ng-content>`:

```html
<div class="card">
  <div class="card-body">
    <ng-content />
  </div>
</div>
```

*`card.html`, a card component whose template marks where content from the parent should be inserted.*

The parent writes markup between the component's tags:

```html
<app-card>
  <h2>Angular Foundations</h2>
  <p>Build single-page applications with components, signals, and the Angular CLI.</p>
</app-card>
```

*The parent supplying content that gets projected into the card's `<ng-content>` slot.*

Everything between `<app-card>` and `</app-card>` renders where `<ng-content />` sits. The card supplies structure and styling; the parent supplies the content. The same card can wrap a course description on one page and an enrollment summary on another, and it knows nothing about either.

Without `<ng-content>` in the child's template, anything written between the tags is discarded silently.

---

## Multiple Slots with `select`

A component can offer several slots, distinguished by the `select` attribute:

```html
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
  <footer><ng-content select="[card-actions]" /></footer>
</div>
```

*A card with three slots: two selected by attribute, and one unnamed slot that catches everything else.*

```html
<app-card>
  <h2 card-title>Angular Foundations</h2>
  <p>Build single-page applications with components and the Angular CLI.</p>
  <button card-actions>Enroll</button>
</app-card>
```

*The parent marking which content goes to which slot by adding matching attributes.*

`select` accepts a CSS selector: an attribute like `[card-title]`, a class like `.footer`, or an element name. The marker attributes on the parent's side, like `card-title`, have no value and carry no data; they only say where each element should go. Content that matches no `select` goes to the unnamed `<ng-content />`, and if there isn't one, it's discarded.

---

## Projected Content Belongs to the Parent

Projected content displays inside the child, but in every other way it still belongs to the parent that wrote it.

### Its Bindings Are the Parent's

Bindings inside projected content read and call the **parent's** class:

```html
<app-card>
  <h2 card-title>{{ course().title }}</h2>
  <button card-actions (click)="enroll(course())">Enroll</button>
</app-card>
```

*Projected content with bindings. `course()` and `enroll()` are members of the parent, not of the card.*

The card never sees `course` and can't change it; it only decides where the heading and button appear. That's what keeps a projecting component reusable: it makes no assumptions about the data inside it.

### Its Styles Are the Parent's

View encapsulation scopes styles by the component that *wrote* the markup, not the one displaying it. The card's stylesheet can style its own `header` and `footer`, but not the `<h2>` the parent projected into them; the parent's stylesheet styles that. It follows directly from how encapsulation works, and it surprises nearly everyone the first time.

---

## Input or Projection?

A parent now has two ways to fill a child: pass values through **inputs**, or pass markup through **projection**. The choice comes down to **who decides the layout**.

- **Use inputs** when the child decides the layout. A course card that always shows a title, an instructor and a start date, in the same arrangement everywhere, should take the course as an input and own its template. Every use looks the same; only the values differ.
- **Use projection** when the parent decides what goes inside. A card frame, a modal, a page section with a standard header: the component provides consistent structure, and each use supplies different contents.

A useful test: if two uses of the component would need different *elements* inside it, not just different values, project. Wrapper components like cards, panels and dialogs are the classic case, and they're often the most reused components in an application. Component libraries such as Angular Material are built on projection for the same reason.

---

## Key Takeaways

- Content projection passes markup from a parent into a child. The child marks the slot with `<ng-content />`; the parent writes content between the child's tags.
- `select` on `<ng-content>` creates named slots matched by CSS selector. Unmatched content goes to the unnamed slot, or is discarded if there isn't one.
- Projected content belongs to the parent: its bindings read the parent's class, and the parent's styles apply to it.
- Use inputs when the child decides the layout and only values vary; project content when the parent decides what goes inside.
