# Angular Curriculum — Migration Plan

Moves the existing Angular material (two units, 19 topics: `001 - Intro`, `002 - Fundamentals`) onto the new ten-unit outline in [new angular currriculum.md](new%20angular%20currriculum.md). The outline started with eleven units; RxJS was later merged into HttpClient. The new outline sets the **structure and sequence**. The existing notes supply most of the **content**, and parts of them are kept where they're stronger than the outline.

**Action vocabulary used below**

| Action | Meaning |
|---|---|
| **Move** | Relocate as-is; only cross-references and headings change |
| **Trim** | Move, then cut sections listed in the row |
| **Split** | One existing file feeds several new topics; each destination keeps only its part |
| **Rewrite** | Same concepts, new approach (usually signal-first); existing prose reused where it still fits |
| **New** | No usable source; write from the outline bullets |

---

## 1. Decisions to Lock First

These change what gets written, so settle them before Phase 2.

| # | Decision | Recommendation | Why |
|---|---|---|---|
| D1 | **Version pin** | ✅ **Decided: Angular 22** for all notes and labs. Updating the labs from `^21.1.0` is part of the migration work, not planning. | Angular 22 (June 2026) is the current major and is in Active support until about June 2027, then LTS until about June 2028. Angular 21 is already LTS-only (until about June 2027). Angular 23 isn't expected until about June 2027, since Angular now ships one major a year. |
| D2 | **Signal forms** | ✅ **Decided: keep**, as their own topic in unit 009 (Forms) | They became stable in Angular 22. The new outline dropped them, but the existing Forms notes already cover them well. *(This reverses my earlier advice, which assumed they were still experimental, as they were in Angular 21.)* |
| D3 | **Guided examples (GCEs)** (6 Angular 17 projects + 1 incomplete Angular 21 one) | ✅ **Decided: re-create from scratch** on Angular 22, so that every unit has coverage. Retire the old projects (see §6). | GCEs are the asynchronous replacement for lecture and demo, so a unit without one has no async delivery path. Upgrading the old projects wouldn't save work. They're Angular 17 and module-era, and one teaches an error (a service in `imports`). Directives is an empty scaffold, Signals is unfinished, and only 7 exist for 10 units. Two teaching points are worth carrying forward (§6). |
| D3a | **GCE granularity** | ✅ **Decided: one GCE per unit** (10 projects) | Each unit is one lesson and gets one set: notes, a GCE, lab(s) and a review. |
| D4 | **Backend for HTTP labs** | ✅ **Decided: a simple Java Spring REST backend**, shared by every lab and GCE that makes HTTP calls (§11) | The current HttpClient lab reads a static JSON file from `public/`, which can't accept POST, PUT or DELETE. The new outline asks for all four. One shared backend means each lab and GCE doesn't need its own. |
| D5 | **Lab numbering** | ✅ **Decided: drop the global "Lab 1 … Lab 11" numbers**; refer to labs by name | The labs cross-reference each other by number (about 30 references). Every reorder breaks them. |
| D6 | **Legacy syntax** (`@Input()`, `*ngIf`, NgModules, `ngOnChanges`) | ✅ **Decided: one short "In older code" callout** in the topic that teaches the replacement; no labs, no code beyond a single snippet | Associates placed on client projects will meet legacy code, but the course has no time to teach two ways. A paragraph next to the modern form is enough for recognition. |
| D7 | **Time budget** | ✅ **Decided: about 40 hours for the whole subject**, roughly 3–4 hours per unit (§10) | Units are lessons and aren't tied to calendar days. Delivery is usually one workweek, sometimes four days, and trainers can run over where they need to. The budget is what keeps scope in check. |
| D8 | **Folder layout** | ✅ **Decided: no topic folders.** Each unit is one folder holding its content directly (layout below). | One unit is one lesson, so the unit folder is the lesson. A topic is a numbered notes file, not a folder. The `notes` and `labs` skills assume `<Unit>/<Topic>/`, so for this subject, write to the unit-level folders instead. `reading-questions` already writes to unit-level `Review/` and `Instructor/`. |
| D9 | **Service decorator** | ✅ **Decided: teach `@Service()`** as the primary form; `@Injectable({ providedIn: 'root' })` gets an "In older code" callout | Angular 22 added `@Service()`, and `ng generate service` now generates it. It's the same as `@Injectable({ providedIn: 'root' })`. `@Service({ autoProvided: false })` opts out of root, and a `providers` entry on a component still gives that component its own copy (verified on 22.3). |

**Unit layout (D8):**

```
<Unit>/
├── Notes/              001 - <Topic>.md, 002 - <Topic>.md, …  (one file per topic in §3)
├── Guided Examples/    the unit's GCE project
├── Labs/               001 - <Lab>/, 002 - <Lab>/  (at most two)
├── Review/             Reading Questions.md
└── Instructor/         Answer Key.md
```

Folders appear as a unit needs them; keep this flexible rather than enforcing it. Unit 001's TypeScript pre-read is `Notes/000 - TypeScript for Angular (pre-read).md`, or a separate pre-read file if that suits better.

---

## 2. Changes to the New Outline

✅ **Applied in Phase 1.** The outline is now the single source of truth. Where this plan and the outline disagree, the outline wins. The list below is kept as a record.

1. **Break every unit into numbered topics.** The outline lists bullets only at unit level. Each topic becomes one numbered file in the unit's `Notes/` folder (D8). The topic lists in §3 are the proposal.
2. **Unit 001:** add *TypeScript for Angular* as a pre-read topic. Add one bullet: `ng test` runs the spec file `ng generate` creates, as an early first look at testing ahead of the Testing unit.
3. **Swap content between units 002 and 005.** Unit 002 keeps `inject()`, providers and `providedIn: 'root'`, demonstrated with a stateless service. The **injector hierarchy, component-level providers and injection tokens** move to unit 005. **Content projection** moves the other way, from 005 to 002: it's a way of composing components and needs neither inputs nor services. This leaves 002 as "build, compose and inject components", and keeps 005 from being the heaviest unit (§10).
4. **Unit 003:** open with *how Angular updates the screen* (the "value changed but the screen didn't" problem) so signals arrive as the answer.
5. **Unit 006:** state the current defaults. New projects have been zoneless since Angular 21. In Angular 22, **OnPush became the default** for any component that doesn't set `changeDetection`, and the old default was renamed **`ChangeDetectionStrategy.Eager`**. *(Verified against the Angular v22 announcement and angular.dev's component configuration guide.)* `ng update` keeps existing components on `Eager`, so associates will see `Eager` written out in upgraded codebases. That gets an "In older code" callout (D6).
6. **RxJS merged into HttpClient.** RxJS is trimmed to what HTTP code needs and becomes the first topic of the HttpClient unit (now 008). There's no RxJS lab, and Subjects become an "In older code" callout. Units 009–011 became 008–010.
7. **Forms (now 009):** add signal forms (D2). The lab uses template-driven forms.
8. **Sequencing notes:** add the legacy-callout policy (D6), the version pin (D1), and the reason TypeScript is a pre-read.
9. **Add a "Future unit candidates" section** for what's out of scope: `FormArray` and dynamic forms, NgRx and state management, SSR and hydration, deployment and CI/CD.
10. **Absorb the root README's "Material Notes"** (coverage table, lab summaries, gaps) into the outline. The README describes the old two-unit structure, and it will be replaced.

---

## 3. Target Structure and Content Mapping

Source abbreviations: `I-0xx` = `001 - Intro/0xx`, `F-0xx` = `002 - Fundamentals/0xx`. Section names refer to the `##`/`###` headings in each source note. A reference such as `005/003` means unit 005, `Notes/003 - …md`.

### 001 - CLI and Hello World

| New topic | Source | Action | Notes |
|---|---|---|---|
| 000 - TypeScript for Angular *(pre-read)* | I-003 | **Trim** | Shorten *Constructor Parameter Properties*, because `inject()` replaces most constructor injection. |
| 001 - What Angular Is | I-001 | **Trim** | Keep the SPA model and framework vs. library. Cut version history. Keep *Reading Version-Specific Docs* as one paragraph. |
| 002 - The Angular CLI | I-002 | **Split** | Keep install, `ng new` prompts, `ng serve`, `ng generate`, `ng build`. Add the `ng test` bullet. *What a Component Folder Contains* and *Inline Templates* move to 002/001. |
| 003 - Project Anatomy and Bootstrapping | I-002 *Project Anatomy* + F-001 | **Merge + Trim** | Startup sequence, `app.config.ts`, the `provide*()` pattern. Reduce the NgModule history to an "In older code" callout. Keep a short *Organizing an Application as It Grows*. |
| 004 - Building the App | I-005 | **Trim** | Keep what's in `dist/`, serve vs. build, AOT (one paragraph), reading chunk names (unit 007's lazy loading points back here), and static hosting. Cut budgets, source maps, and minification detail. |

### 002 - Components and Dependency Injection

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Components | F-002 + I-002 *component folder / inline templates* | **Move + Merge** | Already matches the outline, including encapsulation. Lab: Components (§5). |
| 002 - Content Projection | F-004 *Content Projection* | **Move** | Moved here from unit 005 (§2 item 3). Already covers multi-slot projection with `select`. |
| 003 - Dependency Injection | F-006 *@Injectable*, *inject()*, *Where inject() Is Allowed*, *How Angular Resolves a Dependency*; F-001 providers | **Split + New** | **New:** why a class receives dependencies instead of creating them, shown with a stateless service such as a logger. **Rewrite** to `@Service()` (D9); `@Injectable({ providedIn: 'root' })` and constructor injection become one "In older code" callout. Shared-state services wait for unit 005. |

### 003 - Signals and Data Binding

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - How Angular Updates the Screen | I-004 | **Trim** | Cut *Where This Is Heading*. End by pointing to signals. |
| 002 - Signals | F-005 sections `signal()`, `computed()`, `effect()`, *Signals vs. Plain Properties* | **Split** | `input()`/`output()`/`model()` move to 005/001. The change-detection, zoneless, OnPush and DevTools sections move to 006/002. |
| 003 - Data Binding | F-003 | **Rewrite** | Examples bind signals instead of plain properties, including `[(ngModel)]` on a `WritableSignal`. *Class and Style Bindings* moves to 004/002. Keep *Key Modifiers* and *Attribute Binding* from the old notes. |

### 004 - Control Flow, Directives and Pipes

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Built-in Control Flow | F-009 | **Trim** | Cut *Migrating From the Old Syntax*. Reduce *Why Angular Replaced the Structural Directives* to an "In older code" callout covering `*ngIf`/`*ngFor`. |
| 002 - Attribute Directives | F-003 *Class and Style Bindings* + F-008 | **Merge + Trim** | Class and style bindings first, then a custom attribute directive using `host`. Keep *Components Are Directives With a Template*. Cut `ngClass`/`ngStyle`, the structural-directive sections, and `ElementRef` as the main approach. Mention `@HostBinding`/`@HostListener` in one line. |
| 003 - Pipes | F-010 | **Trim** | Cut impure pipes. Keep one paragraph on pure pipes (why mutating an array doesn't re-run a pipe). The `async` section moves to 008/001. |

### 005 - Component Communication and Services

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Inputs, Outputs and Models | F-004 + F-005 `input()`/`output()`/`model()` | **Rewrite** | Signal-first. Keep *Unidirectional Data Flow* and *Why a Child Shouldn't Mutate a Parent's Object* (strong existing material). `@Input()`/`@Output()` become an "In older code" callout. |
| 002 - Services and Shared State | F-006 *Separation of Concerns*, *Services as the Home for Shared State* | **Split + New** | **New:** an opening that shows passing data through several layers becoming burdensome, before the service solves it. |
| 003 - The Injector Hierarchy | F-006 *Other Provider Scopes* | **Expand + New** | Root vs. component-level providers. **New:** `@Service({ autoProvided: false })` (D9) and injection tokens. Salvage the "each component gets its own instance" trap from the Services guided example (ANG-GCE-SERVICES). |

### 006 - Lifecycle and Change Detection

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Lifecycle Hooks | F-011 | **Trim** | Keep `ngOnInit`, `ngOnDestroy`, `DestroyRef`, `ngAfterViewInit`. `ngOnChanges` becomes a callout with its signal alternative. Reduce the remaining hooks to one list. `takeUntilDestroyed` moves to 008/001, with a pointer from here. |
| 002 - Change Detection | F-005 *How Signals Change Change Detection*, *Zoneless Angular*, *OnPush*, *DevTools* | **Split + Rewrite** | **Fix the outdated claim** that "Zone.js remains the default" and state the Angular 22 defaults (outline change 5). The existing *OnPush* section presents it as an opt-in, so reframe it as the default and explain when it re-checks a component: an input changes, a signal it reads updates, or an event fires inside it. Point back to 005/001's *Why a Child Shouldn't Mutate a Parent's Object*, because under OnPush that mutation is exactly what fails to update the view. Keep the DevTools section, which isn't in the outline. |

### 007 - Routing

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Routes and Navigation | F-013 | **Move** | Covers everything the outline lists. Keep *Query Parameters* and *Child Routes*, kept short. |
| 002 - Lazy Loading | F-013 line 386 (one sentence) | **New** | `loadComponent`, plus `loadChildren` by name. Show the new chunk in `ng build` output, pointing back to 001/004. |
| 003 - Route Guards | F-014 | **Move** | Keep *Guards Are UX, Not Security*. Add the routing guided example's "three guard styles, only the `CanActivateFn` signature matters" point, if it isn't there already. |

### 008 - HttpClient *(RxJS merged in)*

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Observables for HTTP | F-012 *Observables vs. Promises*, *Lazy Is the Part That Surprises People*, *subscribe() vs. the async Pipe*, *toSignal()*; F-010 `async`; F-011 `takeUntilDestroyed` | **Merge + New** | Only what HTTP code needs: what an observable is, lazy until subscribed, `subscribe()` / `async` / `toSignal()`, `pipe()` with `map` and `catchError`, and one line on `takeUntilDestroyed`. **New:** a short `pipe()`/`map` section. A `BehaviorSubject`-in-a-service "In older code" callout. |
| 002 - Making Requests | F-012 `provideHttpClient()`, `get<T>()`, *The Other Verbs*, *post() Is Lazy Too* | **Split + Expand** | Add starting the Course API (§11). Expand PUT and DELETE beyond one-liners. |
| 003 - Errors and Async State | F-012 *Basic Error Handling*, *Why Async Data Changes How Templates Render*, *resource()* | **Split + Rewrite** | Errors use `catchError` from 008/001. Moving data into signals uses `toSignal()`, plus `httpResource()`. |
| 004 - Interceptors | none | **New** | `withInterceptors()`, a functional `HttpInterceptorFn`, an auth-header example. Notes and GCE only; no lab step. |

### 009 - Forms

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Template-Driven Forms | F-007 *Template-Driven Forms*, *The Shared Vocabulary*, *Showing Errors Only After Touched* | **Split** | Form state, touched-gated errors and submitting are taught here first. This is the form system the lab uses. |
| 002 - Reactive Forms | F-007 *Reactive Forms*, *Built-in Validators* | **Split + New** | **New:** custom validators, which replace the "Advanced topic" line. |
| 003 - Signal Forms | F-007 *Signal Forms*, *Which to Choose* | **Split + Update** | Update the stability wording for Angular 22 (D2). |

### 010 - Testing *(all new)*

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Running Tests with Vitest | none | **New** | `ng test`, spec anatomy, `describe`/`it`/`expect`. |
| 002 - Testing Components | none | **New** | `TestBed`, `ComponentFixture`, querying the DOM, triggering events, waiting for stability in a zoneless app. |
| 003 - Testing Services and HTTP | none | **New** | Service specs, test doubles via providers, `provideHttpClientTesting()` + `HttpTestingController`. |

---

## 4. What Gets Cut

Nothing below is carried into the new tree except where §3 calls for a one-paragraph callout.

- NgModules as a teaching topic, including the Modules guided example (ANG-GCE-MODULES)
- Angular version history
- Bundle internals: budgets, source maps, minification detail
- `ngClass` / `ngStyle`
- Structural directives, including writing custom ones and the asterisk desugaring
- Impure pipes
- The full `ngOnChanges`/`SimpleChanges` treatment, and `ngDoCheck`/`*Checked` hook detail
- *Migrating From the Old Syntax* (control flow)
- Webpack and dynamic components (already absent; listed for completeness)
- RxJS beyond HTTP: `switchMap` and other operators, Subjects as a topic, `toObservable()`, creating streams with `of`/`interval`
- Route-level providers

---

## 5. Labs

Labs live in the unit's `Labs/` folder (D8). In the table below, "New home" gives the unit and the notes topic each lab pairs with.

| Existing lab | New home | Action |
|---|---|---|
| Components | 002/001 | **Keep.** Plain properties are correct here because signals come in unit 003. Edit cross-references only. ✅ Done: regenerated on Angular 22, and a scoped-styles step added because the outline lists component-scoped styles in scope. |
| Data Binding | 003/003 | **Rewrite** signal-first. Absorb the `signal()`, `.set()`, `.update()` and `computed()` steps from the Signals lab. ✅ Done: regenerated on Angular 22 around a `CourseCard` starter (seat count, computed total, reserve, a name field the long way then with `[(ngModel)]`, a promo code via `#ref`); every step verified in a browser. |
| Signals | none | **Retire.** It converts decorator code to signals, which has no purpose once signals come first. Its steps are split between the Data Binding and Parent-Child labs. |
| Parent-Child Communication | 005/001 | **Rewrite** with `input()`/`output()`/`model()` from the start. The Signals lab's finished state is roughly the target. ✅ Done: rebuilt on Angular 22 in the course domain. A `CourseList` parent passes each course to a `CourseCard` (`input.required()`, an optional `featured` input set from `$first`, a `computed()` from the input), the card hosts a generated `SeatPicker` bound with `model()`, and an `enrollRequested` output lets the parent update its catalog with new objects. Every step verified in a browser. |
| Services | 005/002 | **Keep.** It already uses signals. Edit cross-references. ✅ Done: rebuilt on Angular 22 in the course domain (the old study-room version used `@Injectable`). A `CourseList` and an `EnrollmentSummary` start with separate `enrolled` signals; the lab moves them into an `Enrollments` `@Service()` with a private signal, `asReadonly()`, a `computed()` total and `enroll()`/`drop()` methods, proves one instance with a constructor log, then splits it with a component-level `providers` entry. Every step verified in a browser. |
| Built-in Control Flow | 004/001 | **Keep.** Small edit: hold the list in a signal. ✅ Done: regenerated on Angular 22; the starter renders only the first course (`courses()[0]`), and the `*ngFor` aside is gone. Steps (`@for` with `track`, `@if`/`@else`, `@else if`, `@switch`, `@empty`) verified in a browser. |
| Pipes | 004/003 | **Extend into "Pipes and Directives".** Add a short custom attribute directive at the end, in place of a separate Directives lab. The outline pairs a custom pipe with a custom directive, and three labs would push unit 004 well past its budget (§10). Edit cross-references. ✅ Done: regenerated on Angular 22 as "Pipes and Directives". The custom pipe is now `seatStatus` (the old `initials` pipe moved to an exercise), followed by a class and style bindings step and a `Highlight` directive using `host`. `json` was dropped (the outline allows one other built-in pipe; the GCE covers it). Every step verified in a browser. |
| Lifecycle Hooks | 006/001 | **Edit.** Replace the `@Input()` with `input()`. Replace the `ngOnChanges` section with its signal alternative. Add a `DestroyRef` variant of the cleanup step. ✅ Done: rebuilt on Angular 22 in the course domain, following the outline's Starter (an `App` that shows and hides a `CourseDetail` with an `@if`). The detail loads its course from a `Catalog` service in `ngOnInit`, leaks a ticking timer, stops it in `ngOnDestroy`, then moves the cleanup to `DestroyRef`, logs the rendered heading from `ngAfterViewInit`, and compares parent and child hook order. `ngOnChanges` and the decorator input are gone (outline: out of scope). Every step verified in a browser. |
| HttpClient | 008/001–003 | **Rework for D4.** Replace `public/courses.json` with calls to the Course API (§11). Add PUT and DELETE. Practice `subscribe()`, `toSignal()`, and `pipe()` with `map` and `catchError`, since there's no separate RxJS lab. No interceptor step. ✅ Done: rebuilt on Angular 22 with a new starter (an in-memory `CourseService`, a `CourseList` table with **Take a seat** and **Delete**, and a `CourseForm` that emits a `NewCourse`). Steps: meet the API, `provideHttpClient()`, GET (hitting `TS2345` until `load()` subscribes), POST (the unsubscribed-`post()` trap, seen in the Network tab), PUT and DELETE, sorting with `map`, a seats summary with `toSignal()` that visibly loads only once, then failures: `catchError` for the summary, an `error` handler for the list, and the server's `400` field errors read from `HttpErrorResponse.error`. The old "Lab 5/7/8" references are gone with the rewrite. Every step verified in a browser against the Course API. |
| Navigation and Routing | 007/001 | **Rework the starter.** It currently ships with `provideHttpClient()` and a `catchError` reference, but HTTP now comes in the next unit. Replace that with a service that holds hardcoded data in a signal. No lazy-loading step. ✅ Done: rebuilt on Angular 22 from the outline's Starter (a `CourseList` and a `CourseDetail` with an `id` input, stacked, over a `Catalog` service). Steps: routes, outlet, empty-path redirect (with the `NG04014` error when `pathMatch` is removed), links (hitting `NG0950` until `withComponentInputBinding()`), a nav bar with `routerLinkActive` and `exact`, a **Surprise me** button using `Router.navigate()`, and a not-found page with the wildcard route. Every step verified in a browser. |
| Route Guards | 007/003 | **Rework the starter.** It currently ships with the Routing lab's finished state, which breaks the rule that labs stand alone, and it brings the same HTTP problem with it. Give it its own small routed starter (see the outline). ✅ Done: rebuilt on Angular 22 with its own starter (catalog, admin and login pages, and a `Session` service with a signal and a toggle). Steps: find the hole (including a typed URL), `ng generate guard`, attach with `canActivate` and watch it log, return the session flag (a silent block), redirect with `createUrlTree()`, navigate to `/admin` after logging in, and see that logging out doesn't re-run the guard. Every step verified in a browser. |

**New labs needed** (scoped in the outline): Forms (009, template-driven) and Testing (010). Each new lab is about 60–75 minutes (10–12 steps).

| Lab | Unit | Status |
|---|---|---|
| Forms | 009/001 | ✅ Done: new on Angular 22 (`forms-lab`). The starter has a `CourseService` (`getAll`, `create`) on the Course API, a `CourseList` table that reloads on an `added` output, and an empty `AddCourse` panel. Seven steps: signals for the fields, `FormsModule` and the form with `name`s (seeing `NG01352` without one), validation attributes with a live `courseForm.valid` line, a `#titleField="ngModel"` state line (valid, touched, dirty), touched-gated title errors, errors for the other fields, then submit with `[disabled]`, `create()`, the `added` output and `resetForm()` (hitting the `null` trap before passing starting values). Optional exercises: the server's `400` for a whitespace-only title, a `submitted`-based reveal, and more rules. Every step verified in a browser against the Course API. |
| Testing | 010/001–003 | ✅ Done: new on Angular 22 (`testing-lab`, scaffolded with tests on). The starter is a finished app: a `CourseService` with `getAll()` (GET, sorted by start date through `sortByStartDate()`), `remove()` (DELETE) and `sortByStartDate()`, and a `CourseList` with a count line and a **Remove** button per row. Its two generated specs are emptied to a bare `describe`, and `app.spec.ts` is removed. Eleven steps: run the empty specs (`No test found in suite`), test `sortByStartDate()` with `TestBed.inject()` (trying `toBe` to see identity fail), a second test with `beforeEach` (an in-place sort breaks it), HTTP setup, the GET and the DELETE with `HttpTestingController` (dropping the `subscribe` gives `found none`), render the list without a double (`expected 5 to be 2` from the live API), add a `vi.fn()` double through `providers` (dropping `whenStable()` gives `expected +0 to be 2`), DOM checks, the **Remove** click with `toHaveBeenCalledWith` (dropping the second `whenStable()` gives `expected 2 to be 1`), and the full suite with `--reporters verbose` (8 tests, passing with the API stopped). Optional exercises: the load-failure path with `throwError`, a `500` from the server, removing the second course, and an `app.spec.ts` with a double. Every step verified. |

**All labs:** bump to the D1 version pin; remove "Lab N" headings and references (D5); confirm `npm install && ng build` succeeds. Regenerate each project with `npx @angular/cli@22 new <name> --directory=. --defaults --skip-git --skip-tests` (not `--minimal`, which inlines every template in Angular 22, and not a bare `ng new`, which uses whatever CLI is installed globally), delete the leftover `test` script and `tsconfig.spec.json`, then restore the starter. The Components lab (002) is the first done this way.

---

## 6. Guided Examples

GCEs are the **asynchronous lecture modality**: when a unit isn't lectured and demoed live, its GCE is assigned instead. Each GCE is a finished, runnable project whose README walks through the unit's concepts in code. They are **re-created from scratch** on Angular 22 (D3), not upgraded.

**Old GCEs.** Move them to `_archive/Guided Examples (Angular 17)/` in Phase 2 so they stay available for reference. Delete that folder in Phase 4; git history keeps them.

| Old example | Carry forward |
|---|---|
| Hello World (ANG-GCE-HELLO, Angular 17) | Nothing beyond the topic. Rebuilt as the unit 001 GCE. |
| Modules (ANG-GCE-MODULES, Angular 17) | Nothing. Modules are cut (§4). |
| Data Binding (ANG-GCE-DATABINDING, Angular 17) | Nothing beyond the topic. Rebuilt signal-first for unit 003. |
| Services (ANG-GCE-SERVICES, Angular 17) | The demonstration that a component-level provider gets its own instance, using `providers`, **not** `imports` as the old README wrongly says. It goes into the unit 005 GCE and into 005/003's notes. |
| Directives (ANG-GCE-DIRECTIVES, Angular 17) | Nothing. It's an empty scaffold. |
| Routing and Guards (ANG-GCE-ROUTING, Angular 17) | The point that there are three guard styles but only the `CanActivateFn` signature matters. It goes into the unit 007 GCE and into 007/003's notes. |
| Signals (ANG-GCE-SIGNALS, Angular 21, incomplete) | Nothing. It was never finished. |

**New GCEs.** One per unit (D3a), each about 30–45 minutes to work through. Each one:
- is written **after** the unit's notes are final and follows their order and terms, so the async path and the live path teach the same thing;
- shows only concepts taught up to and including its unit (the same rule as labs; for example, nothing in it uses HTTP before unit 008);
- has its own ID in the existing scheme (for example `ANG-GCE-HTTP`); keep the old IDs where the topic carries over (`ANG-GCE-SERVICES`, `ANG-GCE-ROUTING`, `ANG-GCE-SIGNALS`) so existing references still resolve;
- builds with `npm install && ng build` on Angular 22.

Units with no old GCE to draw on: 002, 004, 006, 008, 009, 010.

**Consistency:** there is no skill for GCEs, though `notes`, `labs` and `demos` each have one. Before building the first GCE, write a short `gce` skill covering the README voice and structure, the version table, and the rules above, so all ten come out alike. The `demos` skill is the closest model, since a GCE is roughly a demo script turned into a finished project with a README.

---

## 7. Execution Phases

### Phase 0 — Safety net
✅ **Done.** The subject is now a git repository, and commit `71fdb43` ("v1.0 commit before migrating to new curriculum") holds the pre-migration tree.

### Phase 1 — Decisions and outline
✅ **Done.** D1–D8 are locked, and the outline lists every unit, topic and lab.

### Phase 2 — Restructure only
Create the ten unit folders in the D8 layout. Move each notes file and lab to its primary destination, unedited, renaming notes files to their new topic number. Where a file is **Split**, copy it to every destination, to be trimmed in Phase 3. Move the old guided examples to `_archive/` (§6). Remove the emptied `001 - Intro` and `002 - Fundamentals` folders.
Keeping this phase free of content edits means every later change can be reviewed as a diff against the original text.
*Exit:* every old file is accounted for in §3, §5 or §6, and nothing remains in the old folders.

✅ **Done.** What's on disk now:
- Units 001–009 have `Notes/` folders, and units with labs have `Labs/` folders. Unit 010 (Testing) and the new topics (007/002 Lazy Loading, 008/004 Interceptors) don't exist yet; Phase 3 creates them.
- Every notes file holds the **full, unedited text** of its source note. Where a source was split, each destination got a full copy, and Phase 3 trims it to its part.
- Where a topic merges a second source (§3 "Merge"), that source sits beside it as `<NNN> - <Topic> (merge from <old note>).md`. Phase 3 merges what the topic needs and deletes the file. There are five of these, in 001/003, 002/001, 002/003, 004/002 and 005/001.
- Lab folders are renamed to the outline's lab names. Their contents are unchanged.
- The old GCEs are in `_archive/Guided Examples (Angular 17)/`. The retired Signals lab is in `_archive/Retired Labs/Signals/`, kept as a reference for the Data Binding and Parent-Child rewrites.
- ~~The root `README.md` still describes the old structure, and its links are broken. It gets replaced later (§8).~~ ✅ Replaced in Phase 3: it now introduces the course, the unit layout and setup (including the Course API), and links every unit, GCE and lab. The old "Material Notes" described the retired structure and were superseded by this plan, so nothing from them moved into the outline.

### Phase 3 — Unit by unit, in teaching order
Bring each unit to a teachable state (notes, GCE and labs) before starting the next. That way a cohort can start on the finished units while later ones are still in progress. For each unit:

1. Trim, merge or rewrite the moved notes per §3, using the `notes` skill. Merge in any `(merge from …)` file, then delete it. **Keep each unit's notes to about 2,500–4,000 words in total** (§10). The skill sets no length, so this plan does. If a unit runs over, cut whole sections and note what was dropped.
2. Write the **New** sections and topics.
3. Add the D6 callouts where §3 calls for them.
4. Build the unit's GCE from the finished notes, per §6 (`gce` skill).
5. Rework or create labs per §5 (`labs` skill).
6. Write the unit's review set: `Review/Reading Questions.md` and `Instructor/Answer Key.md` (`reading-questions` skill).
7. Fix the cross-references in §8 that belong to this unit.

**Progress:**
- ✅ **001 - CLI and Hello World** — notes, GCE (ANG-GCE-HELLO) and review set done. Notes run about 4,500 words for 001–004 (about 4,150 without code), slightly over budget; every remaining section maps to an outline bullet.
- ✅ **002 - Components and Dependency Injection** — notes (about 3,300 words), GCE (ANG-GCE-COMPONENTS), Components lab and review set done. DI is taught with `@Service()` (D9). In Angular 22 a missing provider reports `NG0201: No provider found for …`; the old "NullInjectorError" wording no longer exists, so later units should use the new form.
- ✅ **003 - Signals and Data Binding** — notes (about 3,900 words), GCE (ANG-GCE-SIGNALS), Data Binding lab and review set done. Verified in Angular 22: a plain property changed in a template event handler still updates the screen, but one changed from a timer doesn't; a signal update refreshes its whole component, so a plain-vs-signal demo needs separate components; and an array mutated with `push()` inside a click handler still shows in the template while a `computed()` over it stays stale.
- ✅ **004 - Control Flow, Directives and Pipes** — notes (about 3,550 words), GCE (ANG-GCE-DIRECTIVES, reusing the empty scaffold's ID), Control Flow and Pipes and Directives labs, and review set done. Verified in Angular 22: built-in pipes must be imported (`NG8004: No pipe found with name …`); `*ngIf`/`*ngFor`/`*ngSwitch` are deprecated since 20; `@else` may start on a new line; a duplicate `track` key is a dev warning (`NG0955`), a missing one a build error (`NG5002`); a directive missing from `imports` fails silently. The 008 HttpClient lab still refers to "the pipes from Lab 7".
- ✅ **005 - Component Communication and Services** — notes (about 4,050 words with code), GCE (ANG-GCE-SERVICES, built new around a catalog page with two search panels), Parent-Child Communication and Services labs (both rebuilt in the course domain), and review set done. Verified in Angular 22: a missing required input is `NG8008`; a service in `imports` is `NG2012`; binding `[(x)]` to `signal()` instead of `signal` is `NG5002`; an `autoProvided: false` service injected without a provider is `NG0201`; arrow functions are allowed in template event bindings; a child mutating its input's object leaves the parent's `computed()` values and its own stale. The 008 HttpClient lab still refers to "Lab 5".
- ✅ **006 - Lifecycle and Change Detection** — notes (about 2,650 words), GCE (ANG-GCE-LIFECYCLE, built new: a course list whose detail panel logs its hooks, runs a timer cleaned up with `DestroyRef`, and passes each course to an OnPush `SeatStatus` child), Lifecycle Hooks lab (rebuilt) and review set done. Verified in Angular 22: reading a required input in the constructor is a build error (`NG8118: … does not have a value in this context`); hooks run constructor, `ngOnInit`, `ngAfterViewInit`, then `ngOnDestroy` followed by `DestroyRef` callbacks; a parent's `ngAfterViewInit` runs after its child's; a parent mutating an object it passed down updates its own template but leaves an OnPush child (and its `computed()`) stale, while a `ChangeDetectionStrategy.Eager` child updates; a plain property set in `ngAfterViewInit` doesn't appear, and a signal set there re-renders without error; `@if (x())` doesn't narrow a signal's type, so the notes now teach `@if (x(); as x)`. The 008 HttpClient lab still refers to "Lab 8's leak".
- ✅ **007 - Routing** — notes (about 3,750 words: 001 trimmed and rewritten in the course domain without HTTP or RxJS, a new 002 Lazy Loading, 003 trimmed), GCE (ANG-GCE-ROUTING, rebuilt on Angular 22 around a routed catalog with a guarded, lazily loaded admin section and a lazy help page), Routing and Route Guards labs (both rebuilt with their own starters) and review set done. Route parameters are taught with `withComponentInputBinding()` and signal inputs; `ActivatedRoute` gets one paragraph, with its observables pointed forward to 008. Verified in Angular 22: an empty-path redirect without `pathMatch` is refused at startup (`NG04014`), not a redirect of everything, as the old notes said; an unknown URL with no wildcard throws `NG04002`; a missing `RouterLink` import renders an `<a>` with no `href`, silently; a routed component with a required input and no input binding throws `NG0950`; the router reuses the component when only `:id` changes, so a `snapshot` read goes stale while a `computed()` follows; `navigate()` resolves `false` when a guard returns `false`; a guard's `state.url` already includes a child redirect (`/admin/courses`); and lazy chunks are named after the imported file (`admin-routes`, `help`).
- ✅ **Course API** — built at `Course API/` with Spring Boot 4.2.0 on Java 21 (the JDK installed here and an LTS release; Java 25 is the newest LTS, and the README asks for 21 or later). All six endpoints plus `?delay=` are implemented, along with CORS for `http://localhost:4200` and a README. It's seeded with the five-course catalog the rebuilt labs and GCEs already use (101 Angular Foundations to 105 State Management Patterns), not the old `public/courses.json`, so data stays consistent across units; new ids start at 106. Verified with curl: `200`/`201` with `Location`/`204`; `404` with a message; `400` with a field-error map; a `401` on `/api/me` without `Authorization`; `?delay=1500` taking about 1.5 s; and a preflight from `localhost:4200` allowed while one from other origins gets `403`. Notes: Initializr wrote the parent version as `4.2.0.RELEASE`, which doesn't exist on Maven Central (fixed to `4.2.0`), and Boot 4 needs `spring.web.error.include-message` instead of `server.error.include-message`.
- ✅ **008 - HttpClient** — notes (about 4,100 words with code: 001–003 split and rewritten from the old *HTTP & Async Data*, and a new 004 Interceptors), GCE (ANG-GCE-HTTP, new: a catalog that lists, adds, deletes and takes seats through the Course API, with an `httpResource()` list and detail page, a one-time `toSignal()` summary, an `async`-pipe account page and an auth interceptor), HttpClient lab (rebuilt) and review set done. Verified in Angular 22 against the Course API: **`HttpClient` and `Router` are both root-provided (`@Service()`), so `inject()` works with no `provideHttpClient()` or `provideRouter()`; the `provide*()` calls configure them**. `withFetch()` is deprecated (Fetch is the default backend). `httpResource` is stable (`@publicApi 22.0`); its `value()` throws in the error state even with a `defaultValue`; a URL function returning `undefined` leaves it `idle` with no request; it re-fetches when a signal in the URL function changes; and it goes through interceptors. A failed observable behind `toSignal()` throws on every read, which stops rendering of unrelated parts of the page. An unsubscribed `post()` sends nothing. A `204` DELETE emits `null`, then completes. A server that can't be reached gives status `0`. `toSignal()` outside an injection context throws `NG0203`. Interceptors run in array order, and `req.clone({ setHeaders })` leaves the original untouched. **Knock-on fixes:** units 001 and 002 (notes, GCEs, and one question and answer each) said `provide*()` calls make features injectable and that "No provider found for `HttpClient`" means a missing `provideHttpClient()`; both are now reworded around configuration. Two outline bullets were reworded to match: 001's "features are opt-in" and 008's "Making `HttpClient` available with `provideHttpClient()`".
- ✅ **009 - Forms** — notes (about 4,050 words with code; the three files were identical copies of the old notes, now split into template-driven, reactive with new custom validators, and signal forms with the choosing guide), GCE (ANG-GCE-FORMS, new: a routed catalog with a template-driven add page, a reactive edit page with a `notAllCaps` validator, and a signal-forms suggestion page, all against the Course API), Forms lab (new, template-driven) and review set done. Verified in Angular 22: **signal forms are stable (`@publicApi 22.0`) and the API is `form()`, `FormField` (`[formField]`) and `FormRoot` (`form[formRoot]`) from `@angular/forms/signals`; the old notes' `Control`/`[control]` is outdated**. A signal form's `submission.action` runs only when valid; an invalid submit marks every field touched and calls `onInvalid`; `reset()` clears state but keeps the values. Signal-forms error kinds follow the validator names (`minLength`), while the other two systems use `minlength`; `minLength` doesn't report an empty field. `ngModel` without `name` in a form throws `NG01352`. `resetForm()` with no argument writes `null` into the `ngModel`-bound signals; `resetForm(values)` restores them. A misspelled `formControlName` builds but throws `NG01055` on render. `fb.nonNullable` makes `reset()` return to the starting values. `@let` isn't taught, so the notes avoid it.
- ✅ **010 - Testing** — notes (about 4,300 words with code, all new: 001 `ng test`, Vitest and spec anatomy; 002 `TestBed`, `ComponentFixture`, DOM queries, events and `whenStable()`; 003 service specs, test doubles through `providers` with `vi.fn()`, and `HttpTestingController`), GCE (ANG-GCE-TESTING, new: a course catalog with an **Enroll** button whose function, signal service, HTTP service, component and root component all have specs, 16 tests), Testing lab (new) and review set done. Verified in Angular 22.3 with Vitest 5.1 (jsdom, the `@angular/build:unit-test` builder): `describe`/`it`/`expect`/`vi` are globals through `vitest/globals`; a spec file with no tests fails (`No test suite found in file`, or `No test found in suite X` for an empty `describe`); the builder hides `console.log` from passing tests; `--reporters verbose` lists every test; `--watch` defaults to true only in a TTY. After `createComponent()` the template's plain elements exist but no bindings, `@for` or `ngOnInit` have run until `whenStable()`; after a click the handler has run but the DOM is stale until `whenStable()` (or `detectChanges()`); an unset required input throws `NG0950`. `new` on a service that calls `inject()` throws `NG0203`. A component test with no double sends real requests through the default backend and `whenStable()` waits for them. `provideHttpClientTesting()` listed before `provideHttpClient()` lets the real backend win; on its own it also works in 22 (HttpClient is root-provided), but the notes teach the documented pair. `flush()` delivers synchronously; an unsubscribed call gives `found none`; `verify()` reports `Expected no open requests, found 1: …`, and a failing `verify()` can leave `TestBed` unreset for the next test. A double missing a method gives an unhandled `TypeError` that fails the run while its test is listed as passed. `useValue` doubles aren't type-checked; `Mock` from `vitest` types them.

Write the `gce` skill (§6) before starting unit 001. **Build the Course API (§11) before starting unit 008**; it can be done any time before that, in parallel with the earlier units. Unit 010 (Testing) is the largest piece of new writing. Unit 003 and the Parent-Child lab are the largest rewrites.

### Phase 4 — Verification
See the checklist in §9.

---

## 8. Known Cross-References to Fix

**"Advanced topic" pointers.** These now point at units that exist:
- ~~Building & the Bundle, line 202~~ ✅ fixed in 001/004 (now points to the Routing unit)
- Services & DI, line 263 → 005/003
- ~~Forms, line 212 → 009/002 (custom validators)~~ ✅ fixed in the 009 rewrite
- ~~HTTP & Async Data, lines 34 and 348 → 008/004 (interceptors)~~ ✅ fixed in the 008 rewrite
- ~~Routing & Navigation, line 386 → 007/002 (lazy loading)~~ ✅ fixed in the 007 rewrite

**Lab-to-lab references.** About 30 "Lab N" references across the lab READMEs (D5). The ones that also embed outdated assumptions:
- Signals lab: built entirely on "Lab 3's finished state" (retired).
- ~~Lifecycle lab, line 34: explains `ngOnChanges` as "decorator-era", relative to Lab 4~~ ✅ fixed in the 006 rebuild
- ~~Routing lab, lines 24 and 265: rely on HttpClient and `catchError`~~ ✅ fixed in the 007 rebuild
- ~~Route Guards lab, line 23: ships with the Routing lab's finished state~~ ✅ fixed in the 007 rebuild

**Root README.** Its coverage table, lab summaries and gaps list move into the outline (§2, item 10) before the README is replaced.

---

## 9. Verification Checklist

- [x] Every bullet in the revised outline maps to a section heading in some topic's notes. Checked topic by topic; every "In older code" bullet has its callout.
- [x] No notes or lab uses a concept before the unit that teaches it (watch for HTTP, RxJS and `input()` appearing early). No HTTP, RxJS or routing code before its unit and no `input()`/`output()`/`model()` before 005; earlier notes only point forward.
- [x] No "Advanced topic" or "Lab N" strings remain
- [x] Every legacy form appears only inside an "In older code" callout. The one prose mention (`BehaviorSubject` in the 008 GCE) was turned into a callout. Answer-key discussion points and 001's "tells of older material" bullet name legacy forms on purpose.
- [x] Every lab: `npm install && ng build` succeeds on the D1 version pin, and each README step produces what it says it will. All 12 labs build on `@angular/core ^22.3.0` with no warnings. Each lab's steps were walked through when the lab was reworked in Phase 3. The Testing lab's `ng test` reports "no tests", as its emptied-spec starter intends (Step 1).
- [x] The Course API starts from a fresh clone with one command, and every lab and GCE that calls it works against it. A copy of only the files git would include passed `./mvnw package` and ran with `./mvnw spring-boot:run` (five courses; `/api/me` returns 401 without a token). The 008–010 labs and GCEs were checked against it in Phase 3. **When committing:** stage `mvnw` with its exec bit (`git add --chmod=+x "Course API/mvnw"`), or `./mvnw` fails on macOS and Linux.
- [x] Re-estimate each unit from its finished notes, GCE and labs. The subject total stays at or under about 40 hours (§10). Applying §10's rates to the finished material gives about 26 hours (notes 2,600–4,300 words per unit, plus the pre-read; GCE READMEs 1,700–3,200 words; labs of 6–11 steps). The §10 estimates (34.5 hours) stay as the planning figure, leaving margin for live delivery.
- [x] Every unit has exactly one GCE (D3a). Each one builds on Angular 22, follows its unit's notes, and uses nothing taught later. All ten build on `@angular/core ^22.3.0` with no warnings, and their specs pass (82 tests in all; 16 in the Testing GCE).
- [x] `_archive/` is deleted. It was removed from the index with `git rm -r` and from disk, along with its ignored node_modules.
- [x] Version-dependent claims (zoneless default, signal forms and `httpResource` stability, Vitest default) checked against angular.dev. The OnPush default is already verified. The angular.dev guides (v22.3.2) confirm zoneless as the default, OnPush as the default since v22, Vitest for new projects, `HttpClient` injectable without `provideHttpClient()` with fetch as the default backend, and `@Service()`. The signal forms and `httpResource` guides carry no stability label; the installed 22.3 packages mark both `@publicApi 22.0`, and `withFetch()` is `@deprecated` there. The guide says "Karma is still supported", so the outline's "Karma is deprecated" was corrected (no course material mentions Karma).

---

## 10. Time Budget

The whole subject is sized to about **40 hours** (D7). Units are lessons, not days. Trainers group them into days as they see fit and can run over where a cohort needs it.

**Per-unit time.** These are rough planning figures, to be checked against real delivery:

| Piece | Rough time |
|---|---|
| Notes | about 20 minutes per 3,000 words (technical reading with code) |
| GCE | 30–45 minutes |
| Lab | 60–90 minutes for the existing 12–16-step labs; new labs aim for 60–75. Optional exercises aren't counted. |
| Review | 15–20 minutes |

**Estimate after the changes in §2–§6:**

| Unit | Labs | Estimate |
|---|---|---|
| Pre-read: TypeScript for Angular | — | ~1 h |
| 001 - CLI and Hello World | none (the GCE is the hands-on part) | ~2 h |
| 002 - Components and DI | Components | ~3 h |
| 003 - Signals and Data Binding | Data Binding | ~3.5 h |
| 004 - Control Flow, Directives and Pipes | Control Flow; Pipes and Directives | ~4 h |
| 005 - Component Communication and Services | Parent-Child; Services | ~4 h |
| 006 - Lifecycle and Change Detection | Lifecycle | ~2.5 h |
| 007 - Routing | Routing; Route Guards | ~4 h |
| 008 - HttpClient | HttpClient | ~4 h |
| 009 - Forms | Forms | ~3 h |
| 010 - Testing | Testing | ~3.5 h |
| **Total** | | **~34.5 h** |

That's well inside 40 hours. For the shortest delivery (four days, about 32 hours), trainers need to trim about 2½ hours. The easiest cuts are skipping the pre-read, which is covered elsewhere in the program, and running only one of the two labs in unit 004, 005 or 007.

The budget holds only if:
- each unit has **at most two labs**, and new labs stay around 60–75 minutes;
- notes stay around **2,500–4,000 words per unit**, so the trims in §3 have to happen;
- **New** sections in §3 don't add topics beyond those listed. Anything more goes to the outline's "Future Unit Candidates".

Units 006 and 001 are deliberately light. They give trainers room to absorb overruns in the heavier units (004, 005, 007, 008).

---

## 11. Task: Course API (Java Spring backend)

A small Spring Boot REST service that every HTTP lab and GCE calls (D4). It is shared by the whole subject, not owned by one unit. Build it before unit 008 (Phase 3).

**Where:** `Course API/` at the subject root, next to the unit folders.

**Data:** the course catalog the labs already use. `Course` has `id`, `title`, `instructor`, `startDate`, `tuition` and `seatsLeft`, seeded from the existing `public/courses.json`. Keep it in memory with no database, so a restart resets the data, which suits labs that associates rerun.

**Endpoints** (kept to a few):

| Method & path | Purpose | Used by |
|---|---|---|
| `GET /api/courses` | List all | 008 requests, async state |
| `GET /api/courses/{id}` | One course; `404` if missing | 008 typing responses, error handling |
| `POST /api/courses` | Create; `400` with field errors if invalid | 008 POST; 009 form submission |
| `PUT /api/courses/{id}` | Replace | 008 PUT |
| `DELETE /api/courses/{id}` | Remove | 008 DELETE |
| `GET /api/me` | Returns `401` unless an `Authorization` header is present | 008 interceptors: the auth-header example in the notes and GCE |

Optional: a `?delay=<ms>` query parameter on `GET /api/courses`, so loading states are visible in the async-state and `httpResource()` examples.

**Requirements:**
- Runs with one command from a fresh clone, using the Maven wrapper (`./mvnw spring-boot:run`) on port 8080. Use the current Java LTS and Spring Boot release, pinned when it's built.
- Allows CORS from `http://localhost:4200`, so labs need no proxy configuration.
- Has a short `README.md` covering prerequisites (a JDK), how to start it, and the endpoint table.
- Is plain enough that associates coming from Java can read it, but no lab requires changing it.

**Scope rule:** only units from 008 on call it. Units before 008 keep hardcoded data in services, as §5 already says for the Routing labs. Unit 010 tests HTTP with `HttpTestingController` and doesn't need the server running.
