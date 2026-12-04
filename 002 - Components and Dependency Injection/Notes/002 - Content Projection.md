# Content Projection

A component's template normally decides everything that appears inside it. Sometimes, though, a component should supply only the *frame* (a card's border and padding, a panel's header bar) and let whoever uses it decide what goes inside. Passing markup into a component this way is **content projection**.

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

`select` accepts a CSS selector: an attribute like `[card-title]`, a class like `.footer`, or an element name. Content that matches no `select` goes to the unnamed `<ng-content />`, and if there isn't one, it's discarded.

### Projected Content Keeps the Parent's Styles

Content written in the parent's template belongs to the parent for styling purposes, even though it displays inside the child. View encapsulation scopes styles by the component that *wrote* the markup, so the card's stylesheet can style its own `header` and `footer`, but not the `<h2>` the parent projected into them. The parent's stylesheet styles that. It follows directly from how encapsulation works, and it surprises nearly everyone the first time.

---

## Projecting vs. Building the Markup in the Child

Content projection is one of two ways to fill a component, and the choice comes down to **who should decide what appears**.

- **Build the markup in the child** when the component always renders the same structure. A course card that always shows a title, an instructor, and a start date should own that template; every place it's used gets the same layout.
- **Project content** when the component is a container and the parent should decide what goes inside. A card frame, a modal, a page section with a standard header: the component provides consistent structure, and each use supplies different contents.

A useful test: if two uses of the component would need different *elements* inside it, not just different values, project. Wrapper components like cards, panels, and dialogs are the classic case, and they're often the most reused components in an application.

---

## Key Takeaways

- Content projection passes markup from a parent into a child component. The child marks the slot with `<ng-content />`; the parent writes content between the child's tags.
- `select` on `<ng-content>` creates named slots matched by CSS selector. Unmatched content goes to the unnamed slot, or is discarded if there isn't one.
- Projected content is styled by the component that wrote it, the parent, not by the component displaying it.
- Build markup in the child when the structure is always the same; project content when the parent should decide what goes inside.
