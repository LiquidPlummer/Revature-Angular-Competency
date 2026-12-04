# Answer Key: Components and Dependency Injection

## 001 - Components

**Q1:** A component's template can only use the components its class lists in `imports`. What does a project gain from requiring every component to declare this itself?

**A:** Every component's dependencies are visible in one place, on the component itself. Reading a component's decorator tells us exactly what its template can use, with no shared container to track down. This is what makes components **standalone**. Build tooling benefits too: a component nothing imports is easy to identify and leave out of the bundle.

Discussion point: the cost is an error that misleads beginners. A missing entry produces `NG8001: '…' is not a known element`, reported against the template, while the fix belongs in the TypeScript file.

---

**Q2:** Using a child component requires both a TypeScript `import` statement and an entry in the `imports` array. What does each one accomplish?

**A:** The TypeScript **`import`** statement makes the class available to this file as a symbol, which is a TypeScript and JavaScript concern. The **`imports` array** in `@Component` tells Angular that this component's *template* may use that component's tag. They're separate steps at separate levels, and editors usually add the first automatically but not always the second.

```typescript
import { CourseCard } from '../course-card/course-card';

@Component({
  selector: 'app-course-list',
  imports: [CourseCard],
  templateUrl: './course-list.html'
})
export class CourseList { }
```

---

**Q3:** When the same component's tag appears twice on a page, how many instances of its class exist, and what does that mean for their data?

**A:** Two. Angular creates a separate **instance** of the component class for every occurrence of its tag, so each has its own properties and its own state. Changing one card's data doesn't affect the other. The component tree mirrors the nesting in the templates, with one node per tag.

---

**Q4:** CSS is global by default. How does Angular keep a rule in one component's stylesheet from affecting elements in other components?

**A:** **View encapsulation.** At build time Angular adds a generated attribute, unique to each component, to every element in that component's template, and rewrites the component's CSS selectors to require that attribute. A rule like `h3 { color: navy; }` becomes `h3[_ngcontent-ng-c…]`, so it can only match elements the component's own template created.

```html
<h3 _ngcontent-ng-c1458995696>Angular Foundations</h3>
```

Discussion point: this is why a class name such as `.title` can mean twenty different things in twenty components with no naming convention to coordinate.

---

**Q5:** Encapsulation stops component styles from leaking out, but global styles still reach into every component. Why is that combination useful?

**A:** Components get private styles without being cut off from shared ones. Component rules can't collide with each other, while `styles.css` and CSS frameworks can still set fonts, colors, and spacing across the whole application. That's what makes a site-wide design system work alongside per-component styling.

Discussion point: `ViewEncapsulation.None` doesn't make a component's styles "unscoped"; it makes them global for the entire app from the moment the component loads, which is a common source of hard-to-trace style bugs.

---

**Q6:** When does it make sense to write a component's template and styles inline, and why do larger components keep them in separate files?

**A:** Inline `template` and `styles` suit components small enough to read at a glance, such as a line or two of markup. Beyond that, separate files win: editors give full HTML and CSS support in real files, and a long inline template buries the class logic. `ng g c name --inline-template --inline-style` generates the inline form.

---

**Q7:** What signals that part of a template should become its own component, and when is extracting one a mistake?

**A:** Extract when markup is **reused** (the second copy should become a component), when a template **stops fitting on a screen**, or when a component has taken on more than **one clear job**. Extraction is a mistake when it's done for its own sake: a component holding a few lines of markup used once adds indirection without benefit. The same instincts apply to good function boundaries.

---

## 002 - Content Projection

**Q1:** What does content projection let a component do that building all its markup in its own template can't?

**A:** It lets the component supply the **frame** while the parent supplies what goes inside. The child marks slots with `<ng-content>`, and whatever the parent writes between the child's tags renders there. A component that builds its own markup always shows the same structure; a projecting component can wrap different content in every use.

```html
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
</div>
```

Discussion point: `select` creates named slots by CSS selector. Content matching no `select` goes to the unnamed slot, and if there isn't one, it's discarded silently.

---

**Q2:** Why is content projected into a component styled by the parent that wrote it, rather than by the component that displays it?

**A:** View encapsulation scopes elements by the component whose template **created** them. Projected markup is written in the parent's template, so it carries the parent's encapsulation attribute and matches the parent's style rules, even though it renders inside the child. The child's stylesheet can style its own frame elements but not the projected content.

---

**Q3:** How do we decide whether a component should project content or build its markup itself?

**A:** By who should decide what appears. If the component always renders the same structure (a course card that always shows title, instructor, and start date), it **builds the markup itself**. If it's a container and each use needs different *elements* inside it (a card frame, a modal, a page section), it **projects content**.

---

## 003 - Dependency Injection

**Q1:** What problems arise when a class creates its own dependencies with `new`, and how does dependency injection solve them?

**A:** A class that calls `new Logger()` gets its own private copy, must know how to construct the dependency (and change if construction changes), and can't be given a substitute, such as a fake in a test. With **dependency injection**, the class declares what it needs and Angular supplies it. Instances are shared, construction details live in one place, and Angular can be told to supply something else.

```typescript
export class CourseCard {
  private logger = inject(Logger);
}
```

---

**Q2:** Every class that injects a `@Service()` class receives the same instance. Why does sharing one instance matter?

**A:** A **singleton** behaves consistently across the application. Ten components using one logger share its configuration and any work it does across calls, rather than ten copies acting independently. It also makes a service a viable place for data many components need to agree on, which the Component Communication and Services unit builds on.

---

**Q3:** Why is it useful that a `@Service()` class is created the first time something asks for it, rather than when the application starts?

**A:** Startup does no unnecessary work: a service used only on one rarely visited page is never built for users who don't visit it. And because creation is driven by `inject()`, a service that nothing injects can be left out of the bundle entirely, so an unused service costs nothing.

---

**Q4:** Why can `inject()` only be called while an object is being constructed?

**A:** Angular knows which **injector** to resolve against only while it's creating something: during field initializers and the constructor, the **injection context**. Once construction finishes, there's no active context, so `inject()` from an ordinary method throws `NG0203`. In practice this barely restricts us, because a class's dependencies are known when it's created; we inject them up front and use them from any method.

Discussion point: `@Service()` classes go further and can't take constructor parameters at all (`NG2028`), so `inject()` in a field initializer is the standard pattern.

---

**Q5:** A component injects a service that itself injects a second service. What does Angular do to supply the component's dependency?

**A:** Angular looks up a **provider** for the first service in the **root injector** (`@Service()` registered one). If an instance exists, it returns it. If not, it creates one, and creating it runs that service's own `inject()` calls, which Angular resolves the same way, recursively. The component never learns what its dependency depends on.

```typescript
@Service()
export class Pricing {
  private logger = inject(Logger);   // resolved when Pricing is created
}
```

Discussion point: if no provider exists anywhere, Angular throws `NG0201: No provider found for …`, as happens with a class missing `@Service()`.

---

**Q6:** Our own `@Service()` classes never appear in the `providers` array in `app.config.ts`, but framework features such as the router do. Why the difference?

**A:** Both kinds of service are registered in the same root injector the same way: `@Service()` **registers the class itself**, and Angular declares its own services, such as `Router`, with `@Service()` too. What appears in `providers` is **configuration**. `provideRouter(routes)` hands the router this app's route list, something the framework can't know on its own; without it, `inject(Router)` still works, but the router knows no pages. Our services need nothing from the app, so they need no entry. Later, `provideHttpClient()` configures `HttpClient` the same way.
