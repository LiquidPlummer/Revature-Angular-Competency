# Master Answer Key: Angular Foundations

## TypeScript and JavaScript Foundations

**Q1:** TypeScript's types are erased before the browser runs our code. What kinds of mistakes does the type system protect us from, and what kinds can it never catch?

**A:** Types are checked at **compile time**, so they catch mistakes visible in the source: misspelled properties, functions called with the wrong arguments, values that might be `null` or `undefined` but aren't handled, and (because Angular type-checks templates) bindings that don't match the component. They can't catch anything that only exists at **runtime**, most importantly data from outside the program.

The clearest case is `http.get<Course[]>(url)`. The **type parameter** is a promise we make to the compiler, not something it verifies. If the server renames `seatsLeft` to `seats_left`, the app still compiles, the response is accepted as typed, and `course.seatsLeft` is quietly `undefined` everywhere.

Discussion point: the same goes for value types. `startDate` arrives as a string because JSON has no date type. The Network tab's **Response** view shows what actually arrived.

---

**Q2:** Why should a component property that only its template reads be marked `protected` rather than `private`?

**A:** A component's template can read `public` and `protected` members but not `private` ones. `protected` is the narrowest modifier the template can still see, so it keeps the member out of the class's public surface while leaving it usable in the template. `private` then marks helpers the template doesn't touch.

```typescript
export class Cart {
  protected items: string[] = [];      // template can read this
  private taxRate = 0.08;              // template cannot
}
```

---

**Q3:** Decorators are described as configuration rather than behavior. What does `@Component` actually add to a class, and who uses that information?

**A:** A **decorator** attaches **metadata** to a class. Without `@Component`, a class is ordinary TypeScript that Angular has no reason to care about. The decorator records that it's a component, along with its selector, template, styles and `imports`. Angular reads that metadata **at build time** and generates the code that creates and renders the component. `@Directive`, `@Pipe` and `@Service()` work the same way for their kinds of class.

---

**Q4:** Strict mode requires every property to be initialized. Why is frequent use of the definite assignment assertion (`!`) usually a sign that a type is wrong?

**A:** The `!` tells the compiler a property will be assigned before use even though it can't see where, which switches the check off for that property. There's usually a more honest option: give the property an initial value (`= []`), or mark it optional (`?`) so the type admits it may be `undefined` and the compiler makes us handle that. Reaching for `!` often means the type claims more certainty than the code has.

Discussion point: current Angular APIs remove most of the old reasons for `!`. A required input is `input.required<Course>()`, typed as `Course` with no assertion, where older code wrote `@Input() course!: Course;`.

---

**Q5:** In JavaScript, what's the difference between two variables holding the same object and two objects with the same contents? Why does that distinction come up so often in Angular?

**A:** `===` on objects and arrays compares **identity (reference)**: whether both sides are the very same object in memory. Two separately created arrays with identical elements are not `===`. And changing an object in place (`push()`, assigning a property) leaves its reference unchanged.

Angular relies on reference comparison almost everywhere it asks "did this change?":

- A **signal** compares its new value with its old one by reference.
- A **pure pipe** re-runs only when its input's reference changes.
- An **OnPush** component is re-checked when an input receives a new reference.

So **mutating in place is invisible to all three**, and producing a new array or object is the fix for all three at once:

```typescript
// Wrong: same array, so the signal never finds out
this.enrolledNames().push('Ana');

// Right: a new array, so the signal sees a change
this.enrolledNames.update((names) => [...names, 'Ana']);
this.course.update((c) => ({ ...c, seatsLeft: c.seatsLeft - 1 }));
```

Discussion point: the bug is quiet and can look intermittent. If the `push()` happens in a click handler, the event alone refreshes the template, so `{{ enrolledNames().join(', ') }}` may show the new name while a `computed()` count beside it stays wrong. Tests meet the same distinction: Vitest's `toBe` compares identity, so it fails for two equal arrays where `toEqual` (which compares contents) passes.

---

## Angular, SPAs and the CLI

**Q1:** A single-page application loads more JavaScript up front than a server-rendered site. What does it get in exchange, and what kind of application makes that trade worthwhile?

**A:** A **single-page application (SPA)** loads one nearly empty HTML document and its JavaScript once. After that, navigation doesn't discard the page: JavaScript swaps sections in place and fetches only data, not markup. Interactions are fast, there's no full reload, and application state survives navigation. The cost is a slower first paint. The trade suits applications people keep open and work inside, such as dashboards, admin consoles and internal tools. It usually doesn't suit a mostly static content site.

---

**Q2:** Angular is a framework rather than a library. What does that distinction mean, and what does a team gain from it?

**A:** With a **library**, our code is in charge and calls the library when it needs it. With a **framework**, the framework defines the application's shape and calls our code at the right moments: **inversion of control**. Angular decides when a component is created, when its template re-renders and when it's destroyed; we write the code that runs at those points. It also decides the language, structure, routing, HTTP, forms and tooling.

The gain is **consistency**. Two Angular projects at different companies look substantially alike, so a developer moving between them already knows where things live. In a codebase that outlives its original authors, that predictability matters more than the flexibility given up. The cost is a steeper start.

Discussion point: contrast React, which provides rendering and leaves routing, HTTP, forms and build tooling to packages each team chooses, so no two React projects are quite alike.

---

**Q3:** Why does it matter which Angular version a tutorial, answer or existing codebase was written for, and how do we recognize older code?

**A:** Angular ships a new major version every year, and recent versions changed the defaults substantially. Older patterns still work, so older material isn't wrong, but it teaches a different way of writing the same thing. Client projects are often on older versions, so we need to read both. We check a project's version with `ng version` and use the current docs at `angular.dev` (`angular.io` is legacy).

| In older code | Today |
|---|---|
| `@NgModule` and `app.module.ts` | Standalone components with their own `imports` |
| `bootstrapModule(AppModule)` | `bootstrapApplication(App, appConfig)` |
| `RouterModule.forRoot()`, `HttpClientModule` | `provideRouter()`, `provideHttpClient()` |
| `*ngIf`, `*ngFor` | `@if`, `@for` |
| `ngClass`, `ngStyle` | `[class]`, `[style]` bindings |
| `@Input()`, `@Output()` with `EventEmitter` | `input()`, `output()` |
| `@Injectable({ providedIn: 'root' })` | `@Service()` |
| Constructor parameter injection | `inject()` |
| `@HostBinding`, `@HostListener` | The `host` property |
| `ngOnChanges` | `computed()` over a signal input |
| Class-based guards implementing `CanActivate` | `CanActivateFn` functions |
| `BehaviorSubject` holding service state | A private signal exposed with `asReadonly()` |
| Zone.js, `ChangeDetectionStrategy.Default` | Zoneless, OnPush by default |
| Karma and Jasmine | Vitest |

---

**Q4:** Older Angular apps are built around `@NgModule`. What job did a module do, and what took over that job in a standalone app?

**A:** An **NgModule** grouped components together and declared what their templates could use, and the root `AppModule` also configured app-wide features by importing modules such as `RouterModule.forRoot(routes)` and `HttpClientModule`, then served as the thing `bootstrapModule()` started. That job is now split:

- **Each component lists what its own template uses** in its `imports` array, so the dependencies are visible on the component itself.
- **App-wide configuration** lives in `app.config.ts` as `provide*()` calls.
- **Startup** is `bootstrapApplication(App, appConfig)` in `main.ts`.

It's the same idea, declaring what the app needs, with a mechanism that doesn't require a separate container class to track down.

Discussion point: standalone components can still import an NgModule, such as `FormsModule`, which is why some modules remain in current code.

---

**Q5:** Trace what happens from the moment the browser loads `index.html` until the root component appears on screen.

**A:**
1. **`index.html`** loads. It contains an `<app-root>` element the browser doesn't recognize, so it renders an empty element. The build has injected the script tags.
2. **`main.ts`** runs: the first line of our code. It names the root component and the application configuration.
3. **`bootstrapApplication()`** creates the **root injector**, registers the providers from `appConfig`, creates the root component, finds the element matching its **selector**, and renders the template there.
4. **The root component's template** contains other components' tags, and the component tree unfolds from there.

```typescript
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

Discussion point: the selector is the only link between the component and the page. If it doesn't match the tag in `index.html`, the page stays blank and the console shows `NG05104`.

---

**Q6:** None of our `.ts` files or HTML templates reach the browser. What happens to them during the build, and what does ahead-of-time compilation give us while we're developing?

**A:** They're input to a compiler. TypeScript becomes JavaScript with its types erased. With **ahead-of-time (AOT) compilation**, templates become JavaScript functions that create and update the DOM, at build time rather than in the browser. Decorators are replaced by generated code, component CSS is rewritten with scoped selectors, and dozens of source files are bundled into a handful of output files in `dist/<project>/browser/`.

| We write | The browser gets |
|---|---|
| TypeScript classes | JavaScript, with the types erased |
| HTML templates | JavaScript functions that create the DOM |
| `@Component` decorators | Generated code, decorators gone |
| Component CSS files | Styles with rewritten, scoped selectors |

During development, the benefit of AOT is that a template referring to something that doesn't exist **fails the build** (for example `NG8001: '…' is not a known element`) instead of quietly rendering nothing at runtime.

Discussion point: older Angular CLI versions bundled with **webpack**; current versions use a faster esbuild-based builder. The job is the same, and day to day we only see it through `ng serve` and `ng build`.

---

**Q7:** Why does `ng serve` skip optimization, and why does that mean we should check a real build before deploying?

**A:** `ng serve` optimizes for the time between saving a file and seeing the result. Shrinking and combining code is slow, so it skips that work, builds into memory, and rebuilds on every save. `ng build` does the full optimization and writes to `dist/`. Because the two builds differ, the dev server isn't representative of production: sizes and performance differ, and some problems only appear in a real build.

```bash
ng build
npx http-server dist/my-app/browser
```

---

**Q8:** Why can an Angular app be deployed to any static file host, and why must that host be configured to return `index.html` for paths that don't match a file?

**A:** The build output is only static HTML, JavaScript and CSS; all rendering happens in the browser. Node built the app but has no role in serving it, so a CDN, GitHub Pages, nginx or any similar host works.

Routes such as `/courses/42` exist only inside the app's JavaScript. Navigating within the running app works, because the router handles the URL without asking the server. But loading that URL directly (a refresh, a bookmark, a shared link) asks the server for a file at that path, and there isn't one, so it returns **404**. An **SPA fallback** ("rewrite to `index.html`") returns the app's page for any unknown path, and the router takes over from there.

Discussion point: `ng serve` does this fallback automatically, which is why the problem first appears after deployment.

---

## Components and Templates

**Q1:** A component's template can only use the components, directives and pipes its class lists in `imports`. What does a project gain from requiring every component to declare this itself?

**A:** Every component's dependencies are visible in one place, on the component itself, with no shared container to track down. That's what makes a component **standalone**. Build tooling benefits too: a component nothing imports is easy to identify and leave out of the bundle.

```typescript
import { CourseCard } from '../course-card/course-card';   // TypeScript: the symbol

@Component({
  selector: 'app-course-list',
  imports: [CourseCard],                                    // Angular: the template may use it
  templateUrl: './course-list.html',
})
export class CourseList {}
```

The TypeScript `import` statement and the `imports` array are separate steps at separate levels; editors often add the first and not the second.

Discussion point: a missing entry produces an error reported against the template while the fix belongs in the TypeScript file: `NG8001: '…' is not a known element` for a component, `NG8002` for a property such as `ngModel` without `FormsModule`, `NG8004` for a pipe. When a template error names something that clearly exists, check `imports` first.

---

**Q2:** When the same component's tag appears twice on a page, how many instances of its class exist, and what does that mean for their data?

**A:** Two. Angular creates a separate **instance** of the component class for every occurrence of its tag, so each has its own properties and its own state. The **component tree** mirrors the nesting in the templates, with one node per tag.

---

**Q3:** CSS is global by default. How does Angular keep a rule in one component's stylesheet from affecting elements in other components, and why do global styles still reach every component?

**A:** **View encapsulation.** At build time Angular adds a generated attribute, unique to each component, to every element in that component's template, and rewrites the component's CSS selectors to require that attribute. `h3 { color: navy; }` becomes `h3[_ngcontent-ng-c…]`, so it can only match elements the component's own template created.

Global styles in `styles.css` aren't rewritten, so they still apply everywhere. The combination gives components private styles without cutting them off from shared fonts, colors and spacing, which is what lets a site-wide design system work alongside per-component styling.

Discussion point: `encapsulation: ViewEncapsulation.None` doesn't make a component's styles "unscoped"; it makes them global for the entire app from the moment the component loads, a common source of hard-to-trace style bugs.

---

**Q4:** What does content projection let a component do that building all its markup in its own template can't, and how do we decide which approach a component needs?

**A:** **Content projection** lets the component supply the **frame** while the parent supplies what goes inside. The child marks slots with `<ng-content>`, and whatever the parent writes between the child's tags renders there. `select` creates named slots by CSS selector.

```html
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
</div>
```

The deciding question is who should decide what appears. A component that always renders the same structure (a course card showing title, instructor and start date) **builds its markup itself**. A container whose content differs in every use (a card frame, a modal, a page section) **projects content**.

Discussion point: projected markup is styled by the parent that wrote it, not the child that displays it, because encapsulation follows the template that created the element. Content matching no slot is discarded silently.

---

**Q5:** What signals that part of a template should become its own component, and when is extracting one a mistake?

**A:** Extract when markup is **reused** (the second copy should become a component), when a template **stops fitting on a screen**, or when a component has taken on more than **one clear job**. Extraction is a mistake when it's done for its own sake: a component holding a few lines of markup used once adds indirection without benefit. The same instincts apply to good function boundaries.

---

## Signals

**Q1:** Without a framework, why does keeping the screen in agreement with our data get harder as an app grows, and what does a declarative template move out of our code?

**A:** The truth lives in **two places**: our variables and the DOM. In **imperative** UI, every code path that changes a value must also update every element that displays it, so the work grows faster than the app, and a forgotten update fails silently. In **declarative** UI the template says *what* the screen shows for any state, as in `<p>{{ count }}</p>`, and our code only changes data. Keeping the DOM matching the data becomes the framework's job, through **change detection**.

---

**Q2:** When we say a component "re-rendered," what actually happens to its DOM and its class instance?

**A:** Angular re-evaluates the component's bindings, compares each result with what it rendered last time, and updates only the individual pieces of DOM that differ: one text node, one attribute. The page isn't rebuilt and the component isn't re-created. The **instance persists** and its constructor doesn't run again.

Discussion point: the mistaken picture (the component is torn down and rebuilt) leads people to expect state to reset or constructors to re-run. Neither happens.

---

**Q3:** Why does a plain property changed inside a click handler update the screen, while the same change made inside a `setTimeout` doesn't? How does a signal fix it?

**A:** Angular 22 apps are **zoneless**: Angular doesn't watch every variable, and runs change detection only when it's told something relevant happened. An **event bound in the template** is one such reason, so after the click handler runs Angular checks the component and sees the new value. A timer's callback gives Angular no reason to look, so **no check happens**: the value is correct and the screen keeps showing the old one, with no error.

A **signal** tells Angular when its value changes and which templates read it, so changing it schedules an update for exactly those components, wherever the change came from.

```typescript
export class Countdown {
  secondsLeft = signal(10);

  constructor() {
    setTimeout(() => this.secondsLeft.set(9), 1000);   // the screen updates
  }
}
```

Discussion point: when data is right and the screen is wrong, the useful question is "how was Angular supposed to find out about this change?" Older apps used **Zone.js**, which patched browser APIs like `setTimeout` so Angular checked after any async activity; zoneless apps drop that overhead and rely on signals.

---

**Q4:** Reading a signal is a function call rather than a property access. What does that call do besides return the current value?

**A:** Called inside a **reactive context** (a template, a `computed()` or an `effect()`), the read registers the caller as a **dependency**, so the signal can notify it when the value changes. That's **dependency tracking**: reading creates the link, and there's no wiring to write. It's what lets us declare a relationship once and have it stay true for every future value.

```typescript
seatsLeft = computed(() => this.capacity() - this.seatsTaken());
```

Discussion point: forgetting the parentheses in a template shows the signal object itself, such as `[Signal (seatsTaken): 18]`, and the build warns `NG8109`. It's the most common signal mistake.

---

**Q5:** A computed signal has no `set()` or `update()`. What does that guarantee about derived values?

**A:** A **computed signal** is defined entirely by its computation, and the only way to change it is to change a signal it reads. No code anywhere can make `seatsLeft` disagree with `capacity` and `seatsTaken`; the derived value is always consistent with its sources.

Discussion point: computed signals are also **cached** (recalculated only when a dependency changes, and not at all until read) and must be **pure** (read signals and return a value, with no side effects), because Angular decides when and whether to run the computation.

---

**Q6:** An `effect()` that sets one signal from others works. Why is `computed()` the better tool for that, and what kind of work are effects meant for?

**A:** Deriving with an effect runs whether or not anything reads the result, makes the derived signal writable by any code, leaves a moment where a source has changed but the derived value hasn't caught up, and can loop if the written signal feeds back into the effect. `computed()` has none of these problems. **Effects** are for reaching *outside* the application's state: writing to storage, logging, driving a non-Angular library.

```typescript
// Wrong
effect(() => this.seatsLeft.set(this.capacity() - this.seatsTaken()));

// Right
seatsLeft = computed(() => this.capacity() - this.seatsTaken());
```

Discussion point: the rule of thumb is "is this producing a value? Use `computed()`."

---

## Data Binding

**Q1:** How does a binding's punctuation tell us which way data flows between the class and the template?

**A:** Square brackets mean data flowing **in** from the class, parentheses mean events flowing **out** to the class, and both together (the "banana in a box") mean both directions.

| Syntax | Name | Direction |
|---|---|---|
| `{{ value }}` | Interpolation | Class → template, as text |
| `[property]="value"` | Property binding | Class → template, as a value |
| `(event)="handler()"` | Event binding | Template → class |
| `[(property)]="value"` | Two-way binding | Both |

---

**Q2:** Why does `disabled="false"` disable a button, while `[disabled]="false"` leaves it enabled?

**A:** Without brackets, the text is an **HTML attribute**, and attributes are always strings. The `disabled` attribute disables a button just by being present, whatever its value. With brackets, Angular evaluates `false` as a real boolean and assigns it to the element's `disabled` **property**.

```html
<button disabled="false">Enroll</button>     <!-- disabled! -->
<button [disabled]="false">Enroll</button>   <!-- enabled -->
```

Discussion point: attributes come from markup and only set an element's starting properties; properties live on the DOM object and hold real values, and the two can diverge (typing into an `<input>` changes its `value` property, not its `value` attribute). Angular binds to properties. Attributes with no matching property, such as `colspan` and ARIA attributes, need **attribute binding**: `[attr.colspan]`, `[attr.aria-label]`.

---

**Q3:** Why does interpolating a value containing `<b>` tags show the tags as text instead of bold text?

**A:** Interpolation always inserts **text**, and Angular escapes interpolated content. It's deliberate: a real defense against injecting markup or script from untrusted data, such as a course description a user typed.

---

**Q4:** Template expressions allow arithmetic, comparisons and method calls. Why does logic beyond simple arithmetic belong in a `computed()` signal on the class instead?

**A:** Logic in a template can't be tested or reused, and it re-runs every time the component is checked. A `computed()` signal is testable, can be read from several places, and is cached. A practical test: if an expression needs a comment to explain it, it belongs in the class.

Discussion point: template expressions are deliberately restricted (no assignment outside event bindings, no `new`, no globals like `window`) because they exist to read values, not to do work.

---

**Q5:** In an event binding, what does `$event` hold, and why does that differ between a DOM event and a component's output?

**A:** **`$event`** is whatever the event delivers. For a **DOM event** such as `(input)` or `(click)`, it's the browser's native event object, so reading a field's text means `$event.target`, which needs a cast because TypeScript only knows the target as a general `EventTarget`. For a **component output**, it's whatever the child passed to `emit()`, typed by the output, such as a `Course`.

```html
<input (input)="onSearch($event)">
<input (keyup.enter)="search()">
<app-course-card [course]="course" (enrollRequested)="enroll($event)" />
```

Discussion point: key modifiers such as `(keyup.enter)` filter keyboard events so the handler doesn't have to check the key itself.

---

**Q6:** `[(ngModel)]` looks like a special kind of binding. What is it actually made of, and why does it name the signal without parentheses?

**A:** It's shorthand for a property binding in plus an event binding out:

```html
<input [(ngModel)]="studentName">

<!-- expands to -->
<input [ngModel]="studentName()" (ngModelChange)="studentName.set($event)">
```

Any property paired with an event named `<property>Change` can be bound two-way this way, including our own components' `model()` inputs. A two-way binding has to **write** as well as read, so it needs the signal itself; `studentName()` would hand Angular a plain string it can't write back to.

Discussion point: `ngModel` comes from `FormsModule`. Without it in the component's `imports`, the build reports `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`, which is accurate: a plain `<input>` has no such property.

---

**Q7:** When is a template reference variable a better way to get a field's value than binding the field to a signal, and when isn't it?

**A:** A **template reference variable** (`#promoCode`) points at the element itself, so a handler can read its value at the moment it's needed, with no signal, binding or `$event`. That suits one-off reads, such as an Apply button reading a promo code, and imperative actions like focusing an input. It's the wrong choice for state the component needs to keep or react to, because the variable is visible only inside the template.

```html
<input #promoCode placeholder="Promo code">
<button (click)="applyCode(promoCode.value)">Apply</button>
```

Discussion point: on a component's tag, the variable refers to the component instance; assigned a directive's export name, as in `#titleField="ngModel"`, it refers to that directive, which is how template-driven forms read a field's validation state.

---

## Control Flow, Directives and Pipes

**Q1:** `@if` adds and removes content rather than hiding it. How is that different from hiding an element with CSS, and what does it mean for a component inside the block?

**A:** When an `@if` condition is false, the block's elements **aren't in the DOM at all**; CSS hiding leaves the element in place, just invisible. A component inside a false `@if` is **never created**: its constructor doesn't run and it holds no state. When the condition becomes true, Angular creates the content; when it turns false again, Angular destroys it, and any state inside, such as a half-typed input, is lost.

```html
@if (course.seatsLeft === 0) {
  <p>This course is full.</p>
} @else if (course.seatsLeft <= 3) {
  <p>Only {{ course.seatsLeft }} seats left!</p>
} @else {
  <p>Seats available.</p>
}
```

---

**Q2:** Why does Angular require a `track` expression on every `@for`, and why is a unique id usually a better choice than `$index`?

**A:** When the list changes, Angular must decide which existing rows correspond to which new items. Without an identity, the safe answer is to **destroy every row and rebuild it**, which is slow on long lists and visibly wrong, because rebuilt rows lose their state (focus, typed text, a ticked checkbox). The **track expression** gives each item an identity, so Angular keeps rows whose items are still there, adds and removes rows as items come and go, and **moves** rows that changed position.

An id stays with its item wherever it moves. `$index` is the item's **position**: remove the first item and every other index shifts, and after a sort, DOM state stays in its position and ends up on the wrong item. `$index` is acceptable only for simple lists that are never reordered or removed from the middle.

```html
@for (course of courses(); track course.id) {
  <li>{{ course.title }}</li>
} @empty {
  <li>No courses are scheduled yet.</li>
}
```

Discussion point: leaving `track` out is a build error (`NG5002`). The old `*ngFor` made `trackBy` optional, and it was routinely left out. `@empty` renders when the collection has no items, so an empty list doesn't look like a broken page.

---

**Q3:** Why are class bindings usually preferred to style bindings, and when is a style binding the right tool?

**A:** A **class binding** keeps visual details in the stylesheet and gives the state a **name**: the template says *when* a course is `full`, and the CSS says what full looks like. A **style binding** is right when the value is **genuinely computed**, such as a progress bar's width.

```html
<li class="course" [class.full]="course.seatsLeft === 0">{{ course.title }}</li>
<div class="bar" [style.width.px]="course.seatsLeft * 10"></div>
```

Discussion point: both forms touch only what they name, so they combine with a static `class` attribute rather than replacing it. Older code uses the `ngClass` and `ngStyle` directives for the same job.

---

**Q4:** In what sense is a component a directive, and when does behavior call for a custom attribute directive instead of a component?

**A:** To Angular, a **component is a directive with a template**. Both are decorated classes, both attach to elements by a selector, both go in `imports`, and both can bind to their host. The difference is that a component **renders its own DOM**, while an **attribute directive** brings no markup and modifies an element someone else wrote. A directive suits behavior we want on **many different elements**, written once: highlighting on hover, auto-focusing an input, a tooltip. If the behavior needs its own markup, it's a component.

Only one thing can own an element's content, so an element matches **at most one component** but can carry any number of directives, including on a component's tag: `<app-course-card appHighlight>`.

Discussion point: this explains the selector convention. Components use element selectors (`app-course-card`); directives use attribute selectors (`[appHighlight]`) so they can attach to any element.

---

**Q5:** What is a directive's host, and how does the `host` property let a directive change it without touching the DOM directly?

**A:** The **host** is the element the directive is attached to. The `host` property declares bindings on that element with the **same syntax as a template**: each key is a binding, and each value is an expression evaluated against the directive. The directive holds state in a signal, and Angular keeps the host in sync with it, exactly as it does for a component's template.

```typescript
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

Discussion point: each element carrying the attribute gets its own directive instance. Older code does the same with `@HostBinding` and `@HostListener`. A directive missing from `imports` fails silently, because an unknown attribute is valid HTML.

---

**Q6:** Why format a value with a pipe in the template instead of storing the formatted string in the class, and when does a transformation belong in a `computed()` instead?

**A:** A pipe changes **only what the user sees**. The underlying value stays a real number or date, so arithmetic and comparisons still work and sending it to a server sends the right type. Storing `"$1,200.00"` breaks all of that.

A pipe is for **purely presentational** formatting of a single value: currency, dates, capitalization. If the transformed value is **needed in logic**, or the job is **deriving a new collection** such as filtering or sorting a list, it belongs in a `computed()` signal.

```html
<p>{{ course.tuition | currency }}</p>                        <!-- $1,200.00 -->
<p>{{ course.startDate | date: 'fullDate' | uppercase }}</p>  <!-- MONDAY, JANUARY 11, 2027 -->
```

Discussion point: chained pipes run **left to right**, each receiving what the previous one returned, so order matters: reversed, `date` would receive a capitalized string.

---

**Q7:** What does it mean that pipes are pure, and why does that make them cheap to use?

**A:** A **pure** pipe (the default) remembers its last input and parameters and calls **`transform()`** again **only when one of them changes**, compared by reference. A template may be checked many times while its values stay the same, and the pipe runs once. A custom pipe is a class with `@Pipe` and a `transform()` method; extra arguments become pipe parameters.

```typescript
@Pipe({ name: 'seatStatus' })
export class SeatStatusPipe implements PipeTransform {
  transform(seatsLeft: number, almostFullAt = 3): string {
    if (seatsLeft === 0) {
      return 'Full';
    }
    return seatsLeft <= almostFullAt ? 'Almost full' : 'Open';
  }
}
```

```html
{{ course.seatsLeft | seatStatus: 5 }}
```

Discussion point: the reference comparison is why `push()` on an array doesn't re-run a pipe that receives it (see the reference-equality question in the foundations section).

---

## Component Communication

**Q1:** What does "data flows down, events flow up" guarantee about who owns a piece of data, and why does that make components easier to debug and reuse?

**A:** **Unidirectional data flow** means a parent passes data to a child through **inputs**, a child reports interactions through **outputs**, and a child never changes its parent's data directly. Every piece of data has **one owner**, so when a value is wrong, only its owner can have changed it and the search is bounded.

A child that only receives inputs and emits outputs depends on nothing but that **public contract**. It knows nothing about who supplies the data or what happens after it emits, so it can be dropped into any parent.

```
CourseList  (owns the catalog)
    │ data down   ▲ events up
CourseCard  (displays one course, reports clicks)
```

---

**Q2:** Why is `input.required()` better than giving an input a default for data the component can't work without?

**A:** A **required input** makes leaving it out a **build error** (`NG8008: Required input 'course' from component CourseCard must be specified`). A default would hide the mistake: the component would render a blank card, and the bug would surface at runtime, if anyone noticed. Required inputs also need no `!` and are typed as the real type rather than `T | undefined`.

```typescript
course = input.required<Course>();   // must be provided
featured = input(false);             // optional, defaults to false
```

Discussion point: an input is a read-only signal, read by calling it. Older code declares `@Input() course!: Course;`, a plain property read without parentheses, bound by the parent with the same `[course]` syntax.

---

**Q3:** How does a child report something to its parent, and why should the output be named for what happened rather than for what the parent should do next?

**A:** The child declares an **`output()`** and calls `emit()` with a payload; the parent binds it with event binding and receives the payload as `$event`.

```typescript
enrollRequested = output<Course>();
// later
this.enrollRequested.emit(this.course());
```

```html
<app-course-card [course]="course" (enrollRequested)="enroll($event)" />
```

An output reports an **event**; deciding what it means is the parent's job. A command-style name like `addToEnrolled` couples the child to one parent's behavior. An event name stays true on any page, however the parent handles it.

Discussion point: older code declares outputs as `@Output() enrollRequested = new EventEmitter<Course>();`. The parent's binding is identical. Avoid an `on` prefix on the output itself.

---

**Q4:** `model()` lets a child write a value its parent owns. What is a model actually made of, and when is that exception to one-way flow justified?

**A:** A **model input** is an input plus a matching output named `<name>Change`. `[(seats)]="seatCount"` is shorthand for `[seats]="seatCount()"` plus `(seatsChange)="seatCount.set($event)"`, the same mechanism as `[(ngModel)]`. It's justified for components whose **whole purpose is editing one value**: a seat picker, a toggle, a rating. Everything else should use `input()` and `output()`, so the parent stays in control.

```typescript
export class SeatPicker {
  seats = model(1);
}
```

```html
<app-seat-picker [(seats)]="seatCount" />
```

---

**Q5:** An input signal is read-only, yet a child can still change its parent's data through it. How, and why is that a problem even when part of the screen updates?

**A:** The input signal can't be set, but the **object** it holds is the parent's own object, passed **by reference**. So `this.course().seatsLeft = 0` changes the parent's data. The parent's signal still holds the same objects, so it concludes nothing changed: every `computed()` derived from it keeps its old value, OnPush components that receive it aren't re-checked, and the owner's logic never runs. The screen ends up **half-updated**, and ownership blurs, since any child might be the one changing the data.

```typescript
// Wrong: the child mutates
this.course().seatsLeft -= this.seats();

// Right: the child requests, the owner updates with new objects
this.enrollRequested.emit({ courseId: this.course().id, seats: this.seats() });
```

---

## Services and Dependency Injection

**Q1:** What problems arise when a class creates its own dependencies with `new`, and how does dependency injection solve them?

**A:** A class that calls `new Logger()` gets its own private copy, must know how to construct the dependency (and change if construction changes), and can't be given a substitute, such as a fake in a test. With **dependency injection**, the class declares what it needs and Angular supplies it. Instances are shared, construction details live in one place, and Angular can be told to supply something else.

```typescript
@Service()
export class CourseCatalog {
  private logger = inject(Logger);
}
```

Discussion point: older code declares services with `@Injectable({ providedIn: 'root' })` and receives dependencies as constructor parameters, as in `constructor(private logger: Logger) {}`. Both mean the same thing.

---

**Q2:** Why can `inject()` only be called while an object is being constructed?

**A:** Angular knows which **injector** to resolve against only while it's creating something: during field initializers and the constructor, the **injection context**. Once construction finishes there's no active context, so `inject()` from an ordinary method throws `NG0203`. This barely restricts us, because a class's dependencies are known when it's created; we inject them up front and use them from any method.

Discussion point: Angular also calls route guards and interceptors in an injection context, which is why functional guards and interceptors can call `inject()`. `toSignal()` and `takeUntilDestroyed()` have the same requirement.

---

**Q3:** When a component calls `inject()`, how does Angular decide which instance of a service it receives?

**A:** Injectors form a **hierarchy** that follows the component tree, with the **root injector** at the top. A component with a `providers` array has its own injector. `inject()` searches the component's own providers first, then each ancestor's in turn, then the root injector, where `@Service()` classes and `app.config.ts` providers live. The **first match wins**: if an instance exists it's returned, and if not, it's created, which runs that service's own `inject()` calls the same way. If nothing matches, Angular throws `NG0201: No provider found for …`.

```
root injector      Enrollments
└── SearchPane     providers: [SearchState]
    └── SearchBox  inject(SearchState) → SearchPane's instance
```

---

**Q4:** Our own `@Service()` classes never appear in the `providers` array in `app.config.ts`, but framework features such as the router and `HttpClient` do. Why the difference?

**A:** `@Service()` **registers the class itself** in the root injector, and Angular's own services are registered the same way. What appears in `providers` is **configuration**: `provideRouter(routes)` hands the router this app's route list, and `provideHttpClient(withInterceptors([...]))` adds interceptors, things the framework can't know on its own. Our services need nothing from the app, so they need no entry.

Discussion point: in Angular 22, `inject(Router)` and `inject(HttpClient)` work even without the `provide*()` calls; the router just knows no routes. Earlier versions required them (`NullInjectorError: No provider for HttpClient`), and older apps did the same setup by importing `RouterModule.forRoot(routes)` and `HttpClientModule` into an NgModule.

---

**Q5:** How do we decide whether a piece of code belongs in a component or in a service, and what's the sign that shared data should move into one?

**A:** **Separation of concerns:** a component's job is the screen, meaning rendering, handling user events and local UI state such as an open panel. State several components share, business rules, data access and logic used in more than one place belong in a **service**. The practical test: **would this code still make sense if the UI were completely redesigned?**

The sign for shared data is components **forwarding data they never use**. With only inputs and outputs, shared data lives in the nearest common ancestor, and every component in between passes it down and re-emits events up (**prop drilling**). That shows the data doesn't belong to any one component.

---

**Q6:** Why does sharing state through a service depend on the service being a singleton?

**A:** Components share state only because they hold **the same object**. A `@Service()` class has one app-wide instance, created the first time something injects it, so every component that calls `inject(Enrollments)` reads and writes the same signal, and a change made by one appears in every template that reads it. If each component got its own instance, they'd each have their own signal and would disagree. The singleton also lives as long as the app, so the state survives components being created and destroyed.

---

**Q7:** Why does a service keep its writable signal private and expose a read-only view and methods instead?

**A:** **Encapsulation.** With the signal `private`, no component can set it to an arbitrary value. Components read through a **read-only view** (`asReadonly()`, or a `computed()`), and every change goes through a **method that states intent**, which is also the one place to enforce rules, such as refusing a duplicate enrollment. Understanding every way the state can change means reading one class.

```typescript
@Service()
export class Enrollments {
  private enrolled = signal<Course[]>([]);
  readonly courses = this.enrolled.asReadonly();
  readonly count = computed(() => this.enrolled().length);

  enroll(course: Course) {
    if (!this.enrolled().some((c) => c.id === course.id)) {
      this.enrolled.update((courses) => [...courses, course]);
    }
  }
}
```

Discussion point: older services do the same with a private `BehaviorSubject` exposed through `.asObservable()`.

---

**Q8:** When is providing a service at the component level the right choice, and what goes wrong when a service is added to `providers` "to make sure it's available"?

**A:** A **component-level provider** creates an instance **per component instance**, shares it with that component's **descendants**, and **destroys it with the component**. That's right when state belongs to **one part of the screen** and each copy of that part should have its own: two search panels with independent terms, a multi-step form's progress.

`providers` doesn't make a service available (a `@Service()` class already is); it **creates a new instance**. Listing a shared service there gives that component a private copy while the rest of the app uses the root instance, so shared state is silently split: enrolling updates one copy, and the summary reading the other never changes. There's no error, only components that disagree.

```typescript
@Component({
  selector: 'app-search-pane',
  providers: [SearchState],   // a new SearchState for each SearchPane
})
```

---

**Q9:** Why does a configuration object need an injection token to be injected, and what does a token offer over simply exporting a constant?

**A:** DI looks dependencies up by a **key**. For a service, the class is the key. A plain object, string or number has no class, and a TypeScript **interface can't be a key** because interfaces disappear at compile time. An **`InjectionToken<T>`** is that key, and its type parameter types what `inject()` returns. Unlike a constant, a token is **resolved through the injector hierarchy**, so a provider can replace its value for a build, a test or one part of the tree without the injecting code changing.

```typescript
export const CATALOG_CONFIG = new InjectionToken<CatalogConfig>('catalog config');

// app.config.ts
{ provide: CATALOG_CONFIG, useValue: { term: 'Spring 2027', maxSeatsPerEnrollment: 4 } }

// any class
private config = inject(CATALOG_CONFIG);
```

Discussion point: the same `{ provide, useValue }` shape is how tests swap a real service for a test double.

---

## Lifecycle Hooks and Change Detection

**Q1:** Why does a component start its work in `ngOnInit` rather than in its constructor?

**A:** **Inputs aren't set when the constructor runs.** Angular instantiates the class, assigns its inputs, then calls **`ngOnInit`** once. Work that depends on an input, such as loading a course by id, can only run correctly from `ngOnInit`. There's also a design reason: keeping side effects out of the constructor means the class can be created, for example in a test, without anything starting. **The constructor wires up dependencies; `ngOnInit` starts doing things.**

```typescript
export class CourseDetail implements OnInit {
  courseId = input.required<number>();
  private catalog = inject(Catalog);
  protected course = signal<Course | undefined>(undefined);

  ngOnInit() {
    this.course.set(this.catalog.find(this.courseId()));
  }
}
```

Discussion point: the hooks run in order `constructor`, `ngOnInit`, `ngAfterViewInit`, `ngOnDestroy`. A component inside an `@if` is destroyed when the condition turns false, and a **new instance** starts the sequence again when it turns true.

---

**Q2:** Why does a `setInterval` started by a component keep running after the component is destroyed, and how do `ngOnDestroy` and `DestroyRef` prevent that?

**A:** Destroying a component removes its DOM and its template's listeners, but `setInterval` is registered with the **browser**, which knows nothing about Angular. The callback keeps firing, keeps the destroyed instance from being garbage-collected, and another interval starts each time the component is shown again: a **memory leak**. The symptom is an app that gets slower, or does things twice, the longer it's used.

**`ngOnDestroy`** runs just before the component is destroyed, so it's where we release what Angular can't: intervals, `window` listeners, connections, third-party library instances. **`DestroyRef.onDestroy()`** does the same job but lets the teardown be registered right next to the setup it undoes, so it's hard to add one and forget the other.

```typescript
private destroyRef = inject(DestroyRef);

ngOnInit() {
  const timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
  this.destroyRef.onDestroy(() => clearInterval(timerId));
}
```

Discussion point: template event bindings, `effect()`s, the `async` pipe and `toSignal()` clean themselves up. A manual `subscribe()` to a long-lived observable doesn't; `takeUntilDestroyed()` handles that using `DestroyRef` underneath.

---

**Q3:** Why does code that needs the component's rendered elements belong in `ngAfterViewInit`?

**A:** **`ngAfterViewInit`** runs once, after the component's template and all its children have been rendered, so it's the first moment the component's DOM exists. In `ngOnInit` the inputs are set but the template hasn't rendered, so a query for an element finds nothing. Measuring an element, focusing an input, or handing an element to a library such as a chart belongs here. Changing the display from this hook should go through a **signal**, since the view has already rendered.

---

**Q4:** With signal inputs, why is a value derived from an input better expressed as a `computed()` than recalculated in a lifecycle hook?

**A:** `ngOnInit` runs **once**, so a value derived there goes stale when the input later changes. A **`computed()`** tracks the input signal and recalculates whenever it changes, with no hook at all. Hooks are for one-time **actions**: loading data, starting a timer.

```typescript
isFull = computed(() => this.course().seatsLeft === 0);
```

Discussion point: older code reacts to input changes in `ngOnChanges(changes: SimpleChanges)`. With signal inputs, derived values become `computed()`, and side effects that should follow an input go in an `effect()`.

---

**Q5:** Components are OnPush by default in Angular 22. What gives an OnPush component a reason to be checked, and why is it safe for Angular to skip it otherwise?

**A:** An **OnPush** component is checked only when:

- one of its **inputs** receives a new value, compared **by reference**;
- a **signal** its template reads changes;
- an **event** bound in its own template, or a descendant's, fires;
- it's **marked explicitly**, for example by the `async` pipe.

If none of those happened, nothing its template depends on can have changed, provided data is held in signals and updated immutably. Signals make this precise: a signal records which components read it, so a change marks **exactly those components**, and Angular does work in proportion to what changed rather than to the size of the app.

Discussion point: a parent that mutates an object it already passed to an OnPush child updates its own template but not the child's, because the child's input received the same reference. `changeDetection: ChangeDetectionStrategy.Eager` opts a component out; before Angular 22 that was the default (`ChangeDetectionStrategy.Default`). Angular DevTools' **Profiler** shows which components each pass checked.

---

## Routing

**Q1:** Why do links inside an Angular app use `routerLink` rather than a plain `href`?

**A:** An **`href`** is a full browser navigation: the browser discards the page, downloads the app again and starts from scratch, losing all in-memory state such as services. **`routerLink`** lets the router handle the click: it matches the new URL, swaps the component in the **`<router-outlet>`**, and updates the address bar, with no reload. On an `<a>`, `routerLink` still writes a real `href`, so "open in new tab" and screen readers work. `href` remains correct for links that leave the app.

Discussion point: `RouterLink` is a directive and must be in the component's `imports`; without it, the link silently does nothing. `routerLinkActive` adds a class to the link for the current route.

---

**Q2:** Routes are matched in order, and the first match wins. What does that mean for where the `**` wildcard route goes, and for an empty-path redirect?

**A:** The **wildcard** `**` matches every URL, so it must be **last**; placed first, it turns every page into the not-found page. An **empty-path redirect** has a similar problem: with the default prefix matching, the empty path is a prefix of every URL, so **`pathMatch: 'full'`** restricts it to a URL that is entirely empty.

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: '**', component: NotFound },
];
```

---

**Q3:** The router reuses a component when only its route parameter changes. Why does that make `computed()` the right way to derive data from the parameter?

**A:** Navigating from `/courses/101` to `/courses/102` keeps the same `CourseDetail` instance: the constructor and `ngOnInit` don't run again, but with **component input binding** the `id` input updates. A value looked up once in `ngOnInit` keeps showing course 101. A **`computed()`** over the input recalculates whenever the input changes.

```typescript
id = input.required<string>();
protected course = computed(() => this.catalog.find(Number(this.id())));
```

Discussion point: everything from a URL is a **string**, hence `Number()`. Input binding is turned on with `provideRouter(routes, withComponentInputBinding())`.

---

**Q4:** When does a value belong in a query parameter rather than a route parameter?

**A:** A **route parameter** (`/courses/:id`) **identifies** the resource the page is about, so it's part of the path and required. A **query parameter** (`/courses?sort=title`) **refines** a page that would make sense without it: sorting, filtering, paging. Both live in the URL, so a sorted or filtered view can be bookmarked and shared, and **Back** restores it.

---

**Q5:** When should navigation be done with `Router.navigate()` instead of a link?

**A:** Use **`Router.navigate()`** when the navigation **follows logic**: after enrolling, after logging in, after saving, or when code chooses the destination. Anything the user simply clicks to go to a page should be a `routerLink`, because a real link can be opened in a new tab, shows its URL on hover, and is announced as a link by assistive technology. A `<button (click)>` that navigates loses all of that.

```typescript
protected enroll(course: Course) {
  this.enrollments.enroll(course);
  this.router.navigate(['/my-courses']);
}
```

---

**Q6:** What do child routes give a section of an app that separate top-level routes wouldn't?

**A:** **Child routes** render inside a parent route's component, which has its own `<router-outlet>`. The parent, such as an `AdminLayout` with a sidebar, stays on screen as the user moves between child pages, and only the inner outlet changes. The section also gets one place for rules that apply to all of it: child paths are relative to the parent's, and a guard on the parent route protects every child.

---

**Q7:** What does lazy loading change about when a route's code reaches the browser, and which routes are worth loading lazily?

**A:** A route's `component` is imported at the top of `app.routes.ts`, so it's part of the **initial** download whether or not the user ever visits it. **`loadComponent`** uses a dynamic **`import()`** instead, so the build puts that component in a separate **lazy chunk**, downloaded the first time the route is visited. **`loadChildren`** does the same for a whole group of routes.

```typescript
{ path: 'reports', loadComponent: () => import('./reports/reports').then((m) => m.Reports) },
```

It pays off for **sections most users never visit**: admin areas, settings, reports. A page nearly everyone sees gains nothing, because it would be downloaded straight away anyway; making it lazy only adds a separate request.

Discussion point: `ng build` lists these under **Lazy chunk files**, and the Network tab shows the chunk downloading on first visit.

---

**Q8:** Why is a route guard a better place for an access check than the target component's `ngOnInit`, and why should a blocking guard usually return a `UrlTree` rather than `false`?

**A:** The router runs **guards before creating the target component**, so a blocked navigation never constructs it: its template never flashes and its `ngOnInit` never starts work. A guard also keeps the rule in **one place**, listed in each protected route's `canActivate`.

Returning **`false`** cancels the navigation silently, so the link looks broken. A **`UrlTree`** from `router.createUrlTree()` cancels it and redirects somewhere that explains the situation, such as the login page.

```typescript
export const adminGuard: CanActivateFn = (route, state) => {
  const session = inject(Session);
  const router = inject(Router);

  if (session.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
```

Discussion point: older code writes guards as `@Injectable()` classes implementing `CanActivate`. They're deprecated; a function matching **`CanActivateFn`** does the same job, and can call `inject()` because the router runs guards in an injection context.

---

**Q9:** Why is a route guard not a security measure, and what is it actually for?

**A:** A guard runs in the browser, in JavaScript the user has. The bundle can be read, the guard or the service it reads can be changed in the dev tools, and the server can be called directly, bypassing the app. **The real protection is the server refusing unauthorized requests.** Guards are **UX**: they keep users away from pages that can't work for them, send them somewhere useful, and document a route's requirements in the configuration.

Discussion point: ask what someone could reach if the guard were removed. If the answer is a page of errors because the server rejects everything, the design is right; if it's real data, the vulnerability is on the server.

---

## Observables and HttpClient

**Q1:** Signals and observables both represent values that change. Why does Angular represent an HTTP request as an observable, and how do the two fit together in a component?

**A:** An **observable** is a **stream of values delivered over time**, which may complete or fail. That fits a request exactly: there's no value yet, one arrives later or an error does, and then the stream ends. A **signal** always has a **current value** that can be read at any moment, which fits state a template displays. So `HttpClient` returns observables, and components usually turn the result into a signal:

```typescript
protected courses = toSignal(this.courseService.getAll(), { initialValue: [] });
protected openCount = computed(() => this.courses().filter((c) => c.seatsLeft > 0).length);
```

Discussion point: the `initialValue` exists because a signal must have a value before the response arrives. Without it, the signal's type includes `undefined`.

---

**Q2:** Why is a `post()` call that nobody subscribes to never sent, and why is that mistake easy to miss?

**A:** **Observables are lazy.** `post()` returns an observable that *describes* a request; it's sent only when something **subscribes**. A call whose return value is thrown away sends nothing. Nothing fails: no compile error, no runtime error, no failed request, because there's no request at all. With a `get()`, missing data gives it away; with a `post()`, `put()` or `delete()`, the code looks finished and the change never reaches the server.

```typescript
this.courseService.create(course);                              // nothing sent
this.courseService.create(course).subscribe(() => this.load()); // sent
```

Discussion point: laziness is per subscriber, so every subscription sends its own request. Writing `courses$ | async` in three places sends three requests; unwrap once with `@if (courses$ | async; as courses)`. The Network tab is the definitive check.

---

**Q3:** When is `toSignal()` the better way to consume an HTTP observable, and when is `subscribe()`?

**A:** **`toSignal()`** suits data a component **displays**: it subscribes, holds the latest value in a signal, and unsubscribes on destroy, so the data works with `computed()`, templates and OnPush like any other signal. **`subscribe()`** suits requests that **change data** or need custom handling of the outcome, such as reloading a list after a `POST` succeeds or showing a message when it fails, typically triggered by a click.

```typescript
protected addCourse(course: NewCourse) {
  this.courseService.create(course).subscribe({
    next: (created) => this.courses.update((courses) => [...courses, created]),
    error: () => this.message.set('Could not add the course.'),
  });
}
```

Discussion point: `toSignal()` must be called in an **injection context** and subscribes once, so it can't be called from a click handler. The **`async` pipe** does the same job as `toSignal()` in the template and is common in existing code.

---

**Q4:** Why does a `subscribe()` to an HTTP request need no cleanup, while a `subscribe()` to `Router.events` does?

**A:** An HTTP observable **completes** after emitting its one response (or errors), which ends the subscription on its own. `Router.events` is **long-lived**: it emits on every navigation and never completes. A component that subscribes and is then destroyed leaves its handler running, a leak that keeps acting on a component that no longer exists. **`takeUntilDestroyed()`** ends the subscription when the component is destroyed.

```typescript
inject(Router)
  .events.pipe(takeUntilDestroyed())
  .subscribe((event) => console.log(event));
```

---

**Q5:** Why should a service return observables from its HTTP methods rather than subscribing to them itself, and what does `pipe()` let it do before returning one?

**A:** Returning the observable leaves the **caller** to decide how to consume it: `toSignal()` for a displayed list, `subscribe()` with handlers for a delete button. The service stays a thin description of the API (URLs, methods, response types). A service that subscribed internally would pick one strategy for every caller, and callers couldn't react to success or failure. Because the observable is lazy, returning it costs nothing.

**`pipe()`** applies **operators**, each producing a new observable from the one before, so the service can shape the response for every caller: **`map`** transforms each emitted value, and **`catchError`** replaces a failure with another observable.

```typescript
getOpenCourses() {
  return this.http
    .get<Course[]>(this.url)
    .pipe(map((courses) => courses.filter((course) => course.seatsLeft > 0)));
}
```

Discussion point: an HTTP response is one value, so `map` receives the whole array once, and ordinary array methods do the work inside it.

---

**Q6:** Why is `catchError(() => of([]))` often the wrong way to handle a failed request for a list, and what does an error's `status` tell us?

**A:** It turns "the request failed" into "there are no courses", which is **wrong in a way the user can't detect**: the template shows an empty list and nothing suggests the server is down. A failure should be recorded somewhere the template can show it, such as an error signal, even if an empty list is also substituted:

```typescript
catchError((error: HttpErrorResponse) => {
  this.errorMessage.set(
    error.status === 0 ? 'The course server is not responding.' : 'Could not load courses.',
  );
  return of([]);
}),
```

The **`status`** distinguishes failures that need different messages. A **`404`** means the server **responded** and said the resource doesn't exist. **`0`** means **no response arrived at all**: the server is down, the network is unavailable, or the browser blocked the request (for example, CORS).

Discussion point: `of([])` is reasonable where an empty result is genuinely harmless, such as an optional sidebar. The question is whether the user should know something went wrong.

---

**Q7:** What does `httpResource()` give a component that `toSignal()` doesn't, and why must a template check `error()` before reading `value()`?

**A:** `toSignal()` gives a value, but no way to tell "loading" from "loaded but empty" and no way to fetch again. **`httpResource()`** keeps the whole request state together as signals: `value()`, `isLoading()`, `error()`, `hasValue()`, plus **`reload()`**. Its URL is a **function**, and it re-fetches whenever a signal that function reads changes, which pairs naturally with route parameters bound as inputs.

```typescript
id = input.required<string>();
protected course = httpResource<Course>(() => `${this.url}/${this.id()}`);
```

In the error state, **reading `value()` throws**, so a template that reads it first breaks exactly when it needs to show something useful. Checking `error()` first covers every state:

```html
@if (courses.error()) {
  <p>Could not load courses.</p>
  <button (click)="courses.reload()">Try again</button>
} @else if (courses.isLoading()) {
  <p>Loading courses…</p>
} @else {
  @for (course of courses.value(); track course.id) { … } @empty { … }
}
```

Discussion point: writes still go through `HttpClient` with `subscribe()`, because a `POST` is an action at a moment, while `httpResource()` models state. After a successful write, call the list resource's `reload()`.

---

**Q8:** What does an interceptor give us that adding a header in each service method wouldn't, and why does it pass `req.clone()` to `next()` instead of changing `req`?

**A:** An **interceptor** runs on **every request** made through `HttpClient`, including those from `httpResource()`, from one place. Adding the header in each method repeats the same code everywhere, and every new method is another chance to forget it. With an interceptor, services and components don't know the header exists.

**`HttpRequest` objects are immutable**, so `clone()` makes a copy with the changes, and that copy continues down the chain. Immutability makes chaining safe: no interceptor can alter a request that an earlier one, or a retry, still holds.

```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();
  if (!token) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

// app.config.ts
provideHttpClient(withInterceptors([authInterceptor]))
```

Discussion point: like guards, attaching a token isn't security on its own; the server still has to check it.

---

## Forms

**Q1:** Why should a validation error wait until its field is touched, rather than appear whenever the field is invalid, and why isn't `dirty` enough?

**A:** A required field is **invalid the moment the form renders**, so gating on validity alone shows a fresh form covered in errors. **`touched`** means the user visited the field and left it, so a touched-gated error is feedback about something they did. **`dirty`** means the value was changed, which misses a **skipped** field: clicking into a required field and tabbing out leaves it empty and pristine but touched.

```html
<input name="title" [(ngModel)]="title" required minlength="3" #titleField="ngModel" />
@if (titleField.touched && titleField.invalid) { … }
```

Discussion point: the same pattern applies in all three form systems. On submit, untouched fields still need their errors shown: template-driven forms widen the gate with `courseForm.submitted`, reactive forms call `markAllAsTouched()`, and signal forms do it automatically.

---

**Q2:** A reactive form is an object built in the class. What does that let us do that a template-driven form doesn't?

**A:** In a **template-driven** form, the structure is implied by the markup: `ngModel` with a `name` registers each field with the form, and there's no form object in the class. That keeps small forms short, but there's nothing to inspect or unit test without rendering, and dynamic fields mean manipulating the template. In a **reactive** form, the class holds the **`FormGroup`**, so code can check `valid`, read `value`, call `reset()` or `markAllAsTouched()`, and the structure and validators can be tested directly. The template only connects inputs to controls that already exist.

```typescript
protected courseForm = this.fb.nonNullable.group({
  title: ['', [Validators.required, Validators.minLength(3)]],
  tuition: [1000, [Validators.required, Validators.min(0)]],
});
```

```html
<form [formGroup]="courseForm" (ngSubmit)="save()">
  <input formControlName="title" />
</form>
```

Discussion point: reactive forms are what most existing Angular code uses, especially for large or dynamic forms.

---

**Q3:** How do we choose between template-driven, reactive and signal forms?

**A:** All three do the same jobs with the same vocabulary (valid, touched, dirty, validators). **Template-driven** suits a quick, small form, since it builds directly on `[(ngModel)]`. **Reactive** suits large or dynamic forms and is the system most existing code uses. **Signal forms** keep the data in a **model signal we own** and expose all form state as signals, so they're the natural fit for new signal-based code. In an existing app, add new forms in the system it already uses: mixing systems makes the codebase harder to work in, and the gain from switching one form is small.

---

## Testing

**Q1:** A test suite passes before a change and still passes after it. What does that tell us about the change, and what doesn't it?

**A:** It tells us the change didn't break any **behavior the tests cover**. It says nothing about behavior no test checks, and nothing about whether the new behavior is correct unless a test was written for it. A passing suite is evidence in proportion to what it covers, not a guarantee that the app works.

Discussion point: the same logic is why Vitest fails a spec file with no tests, and why a test with no `expect` gives false confidence: it checks nothing.

---

**Q2:** What role do `describe`, `it` and `expect` each play, and why should each `it` check one behavior with a name that reads as a sentence?

**A:** **`describe`** groups related tests, **`it`** is one test, and **`expect`** makes an assertion that fails the test when it doesn't hold. The names join into what a failure reports: "seatLabel uses the singular for one seat". When a test checks one behavior and its name states it, a failure tells us **what broke** before we open any code. A test named "test 3" reports a failure we have to investigate just to understand.

```typescript
describe('seatLabel', () => {
  it('uses the singular for one seat', () => {
    expect(seatLabel(1)).toBe('1 seat left');
  });
});
```

Discussion point: `ng test` runs the specs with **Vitest**, the default for new projects. Older projects run the same kind of spec with **Karma** (a real browser) and **Jasmine**; `describe`, `it`, `expect` and `TestBed` read the same in both.

---

**Q3:** Why should every test get its own fresh setup from `beforeEach`, rather than sharing objects with the tests before it?

**A:** Tests that share state become **order-dependent**: one test's changes leak into the next, so a test can pass or fail depending on which tests ran before it. **`beforeEach`** runs before every test in its `describe`, so each starts from the same known state and can be read, run and debugged on its own. Mock functions are a common case: they **accumulate calls**, so a shared mock can make `toHaveBeenCalled()` pass in a test that never triggered the call.

---

**Q4:** What does `TestBed` provide that a component or service needs before we can test it, and why do we get a service with `TestBed.inject()` rather than `new`?

**A:** **`TestBed`** provides an **Angular environment**: a compiler for the component and its template, an **injector** to supply dependencies, a host element to render into, and change detection. `configureTestingModule()` sets it up much as `app.config.ts` sets up the app, with `imports` for the component and `providers` for its dependencies, and it's rebuilt for every test.

A service that calls `inject()` can only be created inside an **injection context**, so `new CourseService()` throws `NG0203`. **`TestBed.inject()`** creates it through the test's injector, resolving (or replacing) its dependencies.

```typescript
await TestBed.configureTestingModule({
  imports: [CourseList],
  providers: [{ provide: CourseService, useValue: courseService }],
}).compileComponents();

const fixture = TestBed.createComponent(CourseList);
```

---

**Q5:** Why does a component test check the rendered DOM rather than the values in the component's signals, and why must it `await fixture.whenStable()` before reading it?

**A:** The DOM is what the **user sees**, and it's where template bugs show up: a signal can hold the right array while the template renders the wrong thing. Testing through the DOM also ties the test to behavior rather than implementation, so it survives refactoring.

In a **zoneless** app, change detection is **scheduled**, not run on the spot. Right after `createComponent()`, or right after a click handler updates a signal, the DOM is still stale. **`await fixture.whenStable()`** waits until Angular has finished its pending work.

```typescript
button.click();
await fixture.whenStable();   // let the view catch up
expect(el.querySelectorAll('tbody tr').length).toBe(1);
```

Discussion point: older specs call `fixture.detectChanges()` for the same purpose.

---

**Q6:** What goes wrong when a component test uses a service that sends real HTTP requests, and how does a test double reach the component instead?

**A:** The test stops being a unit test: it **depends on a running server**, its **results depend on the server's data**, it can **change real data**, and a failure **doesn't say whether the component or the server** was at fault. A **test double** removes all four problems, and it reaches the component through **dependency injection**: `{ provide: CourseService, useValue: courseService }` registers the double under the `CourseService` key, so the component's `inject(CourseService)` receives it. The component's code doesn't change.

**`vi.fn()`** mock functions let the test also check **what the component asked its dependency to do**, which the DOM can't show:

```typescript
courseService = {
  getAll: vi.fn(() => of(courses)),
  takeSeat: vi.fn((course: Course) => of({ ...course, seatsLeft: course.seatsLeft - 1 })),
};
// …after clicking Enroll
expect(courseService.takeSeat).toHaveBeenCalledWith(courses[0]);
```

Discussion point: replace what **crosses a boundary** or is slow or unpredictable (the network, the clock, storage), and keep simple in-memory dependencies real. Jasmine's equivalent of `vi.fn()` is `jasmine.createSpy()`, or `spyOn()` on an existing object.

---

**Q7:** How does `HttpTestingController` let us test a service's HTTP call without a server?

**A:** **`provideHttpClientTesting()`**, listed after `provideHttpClient()`, replaces the backend that sends requests with one that holds them in memory. The test subscribes to the service method, then uses **`expectOne()`** to find the request and check its URL and method, and **`flush()`** to answer it with a response body. `flush()` delivers synchronously, so the result can be checked on the next line. **`verify()`** in `afterEach` fails the test if any request is still unanswered, catching duplicate or unexpected calls.

```typescript
let result: Course[] = [];
service.getAll().subscribe((courses) => (result = courses));

const req = httpTesting.expectOne('http://localhost:8080/api/courses');
expect(req.request.method).toBe('GET');
req.flush([testing, angular]);

expect(result).toEqual([angular, testing]);
```

Discussion point: HTTP observables are lazy, so `expectOne()` finds nothing if the test forgot to subscribe.
