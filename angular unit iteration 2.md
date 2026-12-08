# Angular Content — Iteration 2 Plan

The settled plan for the next round of changes to the Angular 22 curriculum. Next step: put the structural changes into `new angular currriculum.md` (the outline), and let the outline drive the rebuild.

Old GCEs for reference: `C:\Training\old content\GCEs\Angular GCEs`

---

## Summary of Changes

| # | Change | Units touched |
|---|---|---|
| 1 | Every GCE gets an overview paragraph that carries the key ideas from the notes | All |
| 2 | Change detection moves from 006 into 003 | 003, 005, 006 |
| 3 | 002 previews interpolation and event binding; 003 keeps data binding in full | 002, 003 |
| 4 | New DOM manipulation notes topic and small GCE in 001 | 001, 003 |
| 5 | Content projection (`<ng-content>`) moves from 002 to 005 | 002, 005 |
| 6 | 002 becomes the complete DI unit: providing, plus the injector hierarchy from 005; injection tokens are cut | 002, 005 |
| 7 | 006 becomes Component Lifecycle, and stays small | 006 |

### Structure After Iteration 2

| Unit | Notes topics | Hours (was) |
|---|---|---|
| 001 - CLI and Hello World | 000 TypeScript for Angular (pre-read), **001 The DOM and Single-Page Apps**, 002 What Angular Is, 003 The Angular CLI, 004 Project Anatomy and Bootstrapping, 005 Building the App | ~3.75 h (3) |
| 002 - Components and Dependency Injection | 001 Components *(+ binding preview)*, 002 Dependency Injection, **003 Providers and the Injector Hierarchy** | ~3.75 h (3) |
| 003 - Signals and Data Binding | 001 How Angular Updates the Screen, 002 Signals, 003 Data Binding, **004 Change Detection** | ~4.25 h (3.5) |
| 004 - Control Flow, Directives and Pipes | unchanged | ~4 h (4) |
| 005 - Component Communication and Services | 001 Inputs, Outputs and Models, **002 Content Projection**, 003 Services and Shared State | ~4 h (4) |
| 006 - **Component Lifecycle** | 001 Lifecycle Hooks | ~1.75 h (2.5) |
| 007–010 | unchanged | unchanged |

*Total goes from about 34.5 h to about 36 h, inside the 40 h budget. Unit 003 keeps its title. 006 is renamed and stays small by choice: lifecycle doesn't belong with services, and nothing else fits.*

---

## 1. GCE Overview Paragraph

**Problem.** Each GCE README opens with one sentence on what the project is and a list of what we'll explore. That works only when someone has read the notes first. Without them, the README jumps into code with no mental model.

**Change.** Add an overview after *Running the Project*, just before the first walkthrough section. It says what's coming, and it carries the ideas from the notes that the walkthrough relies on but doesn't explain.

**Rules:**
- One paragraph, two at most. No code.
- Covers the problem the unit solves, its 2 to 4 core ideas, and how they fit together.
- Includes any gotcha the notes treat as essential (for example, `track` in `@for`, or pure pipes and mutation).
- Doesn't replace the notes or summarize every section.

**Where the rule lives.** In the outline, as a new "GCE Conventions" section next to "Notes Conventions". Not in the `gce` skill: subject-specific policy belongs in the outline.

**Sample (004 - Control Flow, Directives and Pipes):**

> An Angular template is HTML with three kinds of extra power, and every section below uses one of them. **Control flow** blocks (`@if`, `@for`, `@switch`) decide which markup exists at all. `@for` needs a `track` expression so Angular can tell which row is which when the list changes, and reuse that row's DOM instead of rebuilding it. **Directives** add behavior to elements that already exist: a class binding toggles a CSS class, and a custom attribute directive packages behavior we can attach to any element. **Pipes** format a value for display without changing it. A pure pipe re-runs only when it receives a new value, which is why changing an array in place doesn't refresh what a pipe shows. Keep the three jobs apart (what exists, how it behaves, how it displays) and the rest of this project reads easily.

---

## 2. Change Detection Moves from 006 to 003

**Now.** 003/001 *How Angular Updates the Screen* introduces the problem and defines change detection only in outline. 006/002 *Change Detection* holds the mechanics:
- Passes over the component tree
- Zoneless scheduling and what triggers a pass
- OnPush and when a component is re-checked
- A parent mutating an object it passed to a child leaves an OnPush child stale
- How signals mark exactly the components that read them
- Angular DevTools
- The Zone.js callout

**Plan.**
- **003** gets a new topic, **004 - Change Detection**, after Signals and Data Binding. It covers passes, zoneless triggers, signals marking readers, DevTools, and a Zone.js callout. 003/001 stays as the problem-first opener.
- **OnPush is cut entirely**, along with `ChangeDetectionStrategy`, the mutation example, and the 006 GCE's `SeatStatus` demo. It's too niche for the course. 005/001's existing "don't mutate a parent's object" rule stands on its own reasons: the owner isn't notified, and ownership blurs.
- **GCEs:** the 006 GCE's zoneless, signals and DevTools sections move to the 003 GCE, building on its *Frozen Countdown*.
- **Labs:** none change. The 006 lab's out-of-scope line about `changeDetection` stays, and so does the one added to the 003 lab.

---

## 3. Data Binding: Preview in 002, Full Treatment in 003

**002 preview.** A short section in 002/001 Components, something like *A Template Talks to Its Class*:
- `{{ title }}` displays a class property.
- `(click)="enroll()"` calls a method.
- Plain properties only: no signals, no property binding, no `$event`.
- It ends by pointing to the Signals and Data Binding unit.

Changing a plain property from a click handler does update the screen, because a template event triggers a check. That sets up 003's opening problem: the same property changed from a timer doesn't update.

**003** keeps its whole Data Binding topic:
- Interpolation and template expressions
- Property and attribute binding
- Event binding, `$event`, key modifiers
- `[(ngModel)]`
- Template reference variables

Its opener now builds on the 002 preview instead of starting cold.

**Knock-on changes.**
- **002 GCE:** add one `(click)` that changes a plain property, for example a **Take a seat** button.
- **002 lab:** stays interpolation-only. A click handler is optional.
- **003, 004 and 005:** no change.

---

## 4. DOM Manipulation Primer (Unit 001)

**Goal.** A brief look at the plain DOM API, so associates see what an SPA does under the hood and what Angular automates.

- **Notes:** new topic **001 - The DOM and Single-Page Apps**, before *What Angular Is*. 001's topics renumber to 001–005; the pre-read stays 000.
  - The DOM as a tree of objects the browser builds from HTML
  - `querySelector`, `textContent`, `classList`, `createElement` and `appendChild`, `addEventListener`
  - A traditional site (each page from the server) vs. an SPA (one page; JavaScript swaps the content)
  - Why that gets hard by hand: state and DOM drift apart. This leads into *What Angular Is*.
- **GCE:** **002 - DOM Primer**, a second, small GCE in 001. Plain `index.html` + `main.js`: no npm and no build, just open the file in a browser. It shows a course list rendered from an array, a click handler, and a two-"page" view switch on `hashchange`.
- **No lab**, as before.
- **003/001** refers back to the primer when it shows its vanilla JS counter.

---

## 5. Content Projection Moves to 005

**Plan.**
- **Notes:** 002/002 *Content Projection* becomes **005/002**, between *Inputs, Outputs and Models* and *Services and Shared State*.
- **Framing:** content projection becomes the third way a parent hands something to a child. Inputs pass values, outputs pass events back, and projection passes markup.
- **Add a short "input or projection?" section.** Use an input when the child decides the layout (a course card that always shows title, instructor, date). Project when the parent decides what goes inside (a card frame, modal or panel). That replaces the current "project vs. build the markup in the child" comparison, which was the best 002 could do without inputs.
- **GCEs:** the 002 GCE's `Card` component and its *Content Projection* section move to the 005 GCE.
- **Labs:** stays out of labs. The 002 Components lab and the 005 Parent-Child lab already list it as out of scope.
- **Check:** 006/001 mentions `ngAfterContentInit` and `<ng-content>`. That's fine, since 005 comes before 006, but update any unit reference.

### Reference: What `<ng-content>` Is

`<ng-content>` lets a component take **markup** from whoever uses it. The child provides the frame; the parent fills it.

```html
<!-- card.html (child) -->
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
  <footer><ng-content select="[card-actions]" /></footer>
</div>
```

```html
<!-- parent template -->
<app-card>
  <h2 card-title>{{ course().title }}</h2>
  <p>Starts {{ course().startDate }}</p>
  <button card-actions (click)="enroll()">Enroll</button>
</app-card>
```

**It isn't binding.** `select="[card-title]"` is a CSS attribute selector, and `card-title` is a marker attribute with no value. No data flows. Angular relocates the markup at compile time, and slot choice is static.

**What associates need to know:**
- **The parent owns projected content.** Its bindings read the parent's class, not the card's.
- **The parent's styles apply to it**, not the card's.
- **Unmatched content** goes to the unnamed `<ng-content />`. If there isn't one, it's dropped silently.
- **Projected content is always created, and appears once.** Inside `@if` it's hidden but still created; inside `@for` it doesn't repeat.
- **Fallback content:** `<ng-content>Untitled</ng-content>` shows a default when the parent supplies nothing.

**Why teach it:** Angular Material and most component libraries are built on it, and so is every layout shell, modal and card wrapper. It's the equivalent of React's `children` and of `<slot>` in Vue and Web Components.

---

## 6. Dependency Injection and Providing, All in 002

**Problem.** 002/003 covers *injecting* well, but *providing* (registering how a dependency is created) only comes up implicitly, through `@Service()`. The old ANG-GCE-SERVICES README framed DI as two halves, provide and inject, and toured the ways to provide.

> Don't carry over that README's "provide a service in a component's `imports` array" section: it's wrong. `imports` is for components, directives and pipes; services go in `providers`.

**002 DI topics after the change** (002/003 becomes 002/002, since content projection leaves):

**002 - Dependency Injection**
- Why DI
- `@Service()`
- `inject()` and injection context
- How Angular resolves a dependency

This is the current material, unchanged.

**003 - Providers and the Injector Hierarchy**
- **Provide vs. inject:** a provider tells an injector how to create something; `inject()` asks for it.
- **Ways to provide:**
  - `@Service()`, which provides itself in the root, is tree-shakable and is the preferred way
  - The `providers` array in `app.config.ts` (`providers: [Logger]`)
  - Component `providers`
- **No provider objects** (`{ provide, use… }`) anywhere in 002. `useValue` first appears in 010, where tests use it to supply test doubles, and 010 already explains it on the spot.
- **Moved in from 005/003:**
  - Injectors follow the component tree
  - Component-level providers
  - The "providing to make it available" trap
  - `NG2012` for services in `imports`
- **Cut from the course:** injection tokens and `@Service({ autoProvided: false })`.
- **Per-component copies are mentioned, not demonstrated.** 002 has no stateful services, so one or two sentences say it, for example: "A service listed in a component's `providers` is created once per instance of that component, shared with its descendants and destroyed with it; a `@Service()` class needs no such entry and is shared app-wide." The 005 GCE and Services lab show it on real shared state.
- **In older code:** extend the callout to cover `@Injectable()` without `providedIn`, plus a `providers: [SomeService]` entry.

**GCE 002:** no new providing demo. Its existing `@Service()` and `inject()` sections cover what's needed.

**No second 002 lab.**

**Knock-on changes.**
- **005/003 Services and Shared State** (was 005/002): its singleton section points back to 002 for component-level providers instead of forward to "the next notes".
- **005 GCE:** keeps the two side-by-side search panels as the worked example of per-component copies, framed as applying 002. Its *Injection Tokens* section and `catalog-config.ts` are deleted, and `SearchState` becomes a plain `@Service()`.
- **005 Services lab:** keeps its component-level provider step. Its README points back to 002.
- **Delete** 005/003 *The Injector Hierarchy* once its content is in 002.

---

## Cross-Cutting Work

- **Outline** (`new angular currriculum.md`):
  - Unit and topic lists, and lab scopes
  - New GCE Conventions section
  - Sequencing Notes to rewrite:
    - "Unit 002 teaches only the basics of DI…"
    - "Content projection sits with Components…"
    - "Signals and Data Binding are one unit…" (add change detection)
    - "Lifecycle and Change Detection follows Communication…"
    - "Services use `@Service()`… callout in 002/003" (topic number changes)
- **Cross-references** in other notes:
  - 007/001 and 008/001 cite "the Lifecycle and Change Detection unit"
  - Anything citing content projection as 002 content, or the injector hierarchy as 005 content. Check 006/001, 008 interceptors and 010 test doubles.
  - Injection-token and `autoProvided: false` questions in the 005 review set and answer key, and in the master files: delete them.
  - Any mention of OnPush. 008/001 cites "the OnPush change detection from the Lifecycle and Change Detection unit".
  - Grep for the rest.
- **Topic renumbering:** 001 (DOM primer added), 002 (projection out, providers in) and 005 (projection in) all shift. Fix links that use those file names.
- **Review sets:** per-unit `Review/Reading Questions.md` and `Instructor/Answer Key.md` for 001, 002, 003, 005 and 006, plus the root `Review/Master Review Questions.md` and `Instructor/Master Answer Key.md`.
- **Folder rename:** `006 - Lifecycle and Change Detection` becomes `006 - Component Lifecycle`. Then update the root `README.md` unit table, links and hours.
- **Labs:** check every "Out of scope" list against the new unit order.

---

## Migration Phases

1. ✅ **Outline.** Update `new angular currriculum.md`: structure, GCE Conventions, lab scopes, sequencing notes.
2. ✅ **Notes.**
   - 001: new DOM primer topic; renumber.
   - 002: binding preview in Components; new Providers and the Injector Hierarchy topic; Content Projection moves out.
   - 003: new Change Detection topic; the opener refers back to the 002 preview and the 001 primer.
   - 005: Content Projection in, with the input-or-projection section; Services points back to 002; delete The Injector Hierarchy.
   - 006: remove Change Detection; rename the folder.
3. ✅ **GCEs.**
   - Build the 001 DOM Primer GCE.
   - Rework the 002 GCE: click preview; Card out.
   - Rework the 003 GCE (change detection), the 005 GCE (Card, search panels reframed) and the 006 GCE (change detection out).
   - Add the overview paragraph to all eleven GCEs.
4. ✅ **Labs.** Check scope lists and point the 005 Services lab back to 002. The 002 lab stays interpolation-only; the optional click handler was left out.
5. ✅ **Review and navigation.** Unit review sets and master files, cross-reference fixes, the folder rename, and the root README.

---

## Decisions Log

| Question | Decision |
|---|---|
| Change detection | Moves from 006 into 003 as its own topic |
| OnPush | Cut entirely, from notes, GCEs, review sets and callouts |
| Data binding | 002 previews interpolation and event binding; 003 keeps everything else |
| 003 title | Unchanged: "Signals and Data Binding" |
| DOM primer | One notes topic and one small GCE in 001 |
| `<ng-content>` | Moves to 005, as the second topic |
| DI and providing | All in 002, including the injector hierarchy |
| Provider objects, injection tokens, `autoProvided: false` | Cut, including `useClass`, `useFactory` and `useExisting`. `{ provide, useValue }` appears only in 010, for test doubles |
| Second 002 lab | No |
| 005 size | Accepted as is |
| 006 | Renamed Component Lifecycle; stays small |
| GCE overview placement | After *Running the Project* |
