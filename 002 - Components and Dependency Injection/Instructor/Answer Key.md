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

**Q8:** Clicking a button bound with `(click)` runs a method that changes a plain property, and the paragraph displaying that property updates, even though the method never touched the paragraph. Why?

**A:** The template **declares** that the paragraph displays the property (`{{ seatsLeft }}`), so the method only has to change the data. An **event binding** runs the method, and because the event came from the component's own template, Angular then refreshes that component's bindings and updates whatever changed. Hand-written DOM code has to find the element and set its text after every change; here the template states the relationship once.

```html
<p>{{ seatsLeft }} seats left</p>
<button (click)="takeSeat()">Take a seat</button>
```

Discussion point: this is a preview. The Signals and Data Binding unit explains exactly when Angular refreshes a component, and why a plain property changed from a timer instead doesn't update the screen.

---

## 002 - Dependency Injection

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

## 003 - Providers and the Injector Hierarchy

**Q1:** Dependency injection has two halves, providing and injecting. What does each half do, and which one is missing when Angular reports `NG0201: No provider found`?

**A:** **Providing** registers, ahead of time, how to create a dependency: a **provider** in an **injector**. **Injecting** asks an injector for the dependency with `inject()` when a class is created. Every `inject()` needs a matching provider somewhere up the chain, so `NG0201` always means the **providing** half is missing: no `@Service()` on the class, and no entry in any `providers` array that the lookup reaches.

Discussion point: `@Service()` hides the providing half by registering the class with the root injector itself, which is why it's easy to forget that half exists until it's missing.

---

**Q2:** Our own `@Service()` classes never appear in the `providers` array in `app.config.ts`, but framework features such as the router do. Why the difference?

**A:** Both kinds of service are registered in the same root injector the same way: `@Service()` **registers the class itself**, and Angular declares its own services, such as `Router`, with `@Service()` too. What appears in `providers` is **configuration**. `provideRouter(routes)` hands the router this app's route list, something the framework can't know on its own; without it, `inject(Router)` still works, but the router knows no pages. Our services need nothing from the app, so they need no entry. Later, `provideHttpClient()` configures `HttpClient` the same way.

---

**Q3:** When a component calls `inject()`, how does Angular decide which instance of a service it receives?

**A:** Injectors form a **hierarchy** that follows the component tree, with the **root injector** at the top. A component with a `providers` array has its own injector. `inject()` searches the component's own providers first, then each ancestor's in turn, then the root injector, where `@Service()` classes and `app.config.ts` providers live. The **first match wins**. If nothing matches, it throws `NG0201: No provider found for …`.

```
root injector      Logger
└── SearchPane     providers: [SearchState]
    └── SearchBox  inject(SearchState) → SearchPane's instance
```

---

**Q4:** When is providing a service at the component level the right choice instead of using the app-wide instance?

**A:** When state belongs to **one part of the screen** and each instance of that part should have its own: two search panels with independent terms, a multi-step form's progress, the selection in one table. A component-level provider creates an instance **per component instance**, shares it with that component's **descendants**, and **destroys it with the component**, so the state starts fresh next time. A root singleton would leak the state between instances and keep it alive after the component is gone.

---

**Q5:** Adding a service to a component's `providers` "to make sure it's available" builds and runs without errors. What goes wrong?

**A:** `providers` doesn't make a service available; a `@Service()` class already is. It **creates a new instance** for that component and its descendants. They now use a private copy while the rest of the app uses the root instance. For a stateless logger that barely matters, but for a service holding data that components are meant to share, the components silently stop agreeing. There's no error.

Discussion point: the rule is to list a service in `providers` only when a separate instance is wanted. Services never go in `imports` either; that fails with `NG2012: Component imports must be standalone components, directives, pipes, or must be NgModules`.
