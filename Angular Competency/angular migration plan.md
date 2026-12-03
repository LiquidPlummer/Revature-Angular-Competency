# Angular Curriculum — Migration Plan

Moves the existing Angular material (two units, 19 topics: `001 - Intro`, `002 - Fundamentals`) onto the new eleven-unit outline in [new angular currriculum.md](new%20angular%20currriculum.md). The new outline sets the **structure and sequence**. The existing notes supply most of the **content**, and parts of them are kept where they're stronger than the outline.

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
| D1 | **Version pin** | **Angular 22** for all notes and labs | Angular 22 (June 2026) is current, and the next major isn't expected until mid-2027. The labs are pinned to `^21.1.0`. Moving now means one version bump instead of two. |
| D2 | **Signal forms** | **Keep**, as their own topic in unit 010 | They became stable in Angular 22. The new outline dropped them, but the existing Forms notes already cover them well. *(This reverses my earlier advice, which assumed they were still experimental, as they were in Angular 21.)* |
| D3 | **Guided examples** (6 Angular 17 projects + 1 incomplete Angular 21 one) | **Archive outside the subject tree**, salvage two ideas into notes (see §6) | They teach the module-era style that the outline cuts. The navigation script also refuses to run when a topic contains a `Guided Examples/` folder (it only recognizes `Notes`, `Labs`, `Review`, `Instructor`). Check whether the `ANG-GCE-*` IDs are referenced in an LMS or tracker before moving them. |
| D4 | **Backend for HTTP labs** | **`json-server`** (or similar) for unit 009 only | The current HttpClient lab reads a static JSON file from `public/`, which can't accept POST, PUT or DELETE. The new outline asks for all four. |
| D5 | **Lab numbering** | **Drop the global "Lab 1 … Lab 11" numbers**; refer to labs by name | The labs cross-reference each other by number (about 30 references). Every reorder breaks them. |
| D6 | **Legacy syntax** (`@Input()`, `*ngIf`, NgModules, `ngOnChanges`) | **One short "In older code" callout** in the topic that teaches the replacement; no labs, no code beyond a single snippet | The outline cuts legacy material, but associates placed on client projects will meet it. A single paragraph next to the modern form keeps recognition without teaching two ways. |

---

## 2. Changes to the New Outline

Apply these to `new angular currriculum.md` in Phase 1. The outline then becomes the single source of truth.

1. **Break every unit into numbered topics.** The outline is unit-level only, and the curriculum hierarchy needs topics (`Angular/<Unit>/<Topic>/Notes`). The topic lists in §3 are the proposal.
2. **Unit 001:** add *TypeScript for Angular* as a pre-read topic. Add one bullet: `ng test` runs the spec file `ng generate` creates, as an early first look at testing ahead of unit 011.
3. **Unit 002 is lighter.** Keep `inject()`, providers and `providedIn: 'root'`, demonstrated with a stateless service. Move the **injector hierarchy, component-level providers and injection tokens** to unit 005.
4. **Unit 003:** open with *how Angular updates the screen* (the "value changed but the screen didn't" problem) so signals arrive as the answer.
5. **Unit 006:** state the current defaults. New projects have been zoneless since Angular 21, and OnPush became the default in Angular 22. *Check the OnPush claim against angular.dev before writing; it's confirmed only in secondary sources so far.*
6. **Unit 008:** extend operators beyond `map` to **`catchError`, `switchMap`**, and add **`takeUntilDestroyed`** under unsubscribing. Update the sequencing note that says "trimmed to `map`".
7. **Unit 010:** add signal forms (D2).
8. **Sequencing notes:** add the legacy-callout policy (D6), the version pin (D1), and the reason TypeScript is a pre-read.
9. **Add a "Future unit candidates" section** for what's out of scope: `FormArray` and dynamic forms, NgRx and state management, SSR and hydration, deployment and CI/CD.
10. **Absorb the root README's "Material Notes"** (coverage table, lab summaries, gaps) into the outline. The navigation skill regenerates `README.md`, which would erase that content.

---

## 3. Target Structure and Content Mapping

Source abbreviations: `I-0xx` = `001 - Intro/0xx`, `F-0xx` = `002 - Fundamentals/0xx`. Section names refer to the `##`/`###` headings in each source note.

### 001 - CLI & Hello World

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - TypeScript for Angular *(pre-read)* | I-003 | **Trim** | Shorten *Constructor Parameter Properties*, because `inject()` replaces most constructor injection. |
| 002 - What Angular Is | I-001 | **Trim** | Keep the SPA model and framework vs. library. Cut version history. Keep *Reading Version-Specific Docs* as one paragraph. |
| 003 - The Angular CLI | I-002 | **Split** | Keep install, `ng new` prompts, `ng serve`, `ng generate`, `ng build`. Add the `ng test` bullet. *What a Component Folder Contains* and *Inline Templates* move to 002/001. |
| 004 - Project Anatomy & Bootstrapping | I-002 *Project Anatomy* + F-001 | **Merge + Trim** | Startup sequence, `app.config.ts`, the `provide*()` pattern. Reduce the NgModule history to an "In older code" callout. Keep a short *Organizing an Application as It Grows*. |
| 005 - Building the App | I-005 | **Trim** | Keep what's in `dist/`, serve vs. build, AOT (one paragraph), reading chunk names (unit 007's lazy loading points back here), and static hosting. Cut budgets, source maps, and minification detail. |

### 002 - Components & Dependency Injection

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Components | F-002 + I-002 *component folder / inline templates* | **Move + Merge** | Already matches the outline, including encapsulation. Lab: Components (§5). |
| 002 - Dependency Injection | F-006 *@Injectable*, *inject()*, *Where inject() Is Allowed*, *How Angular Resolves a Dependency*; F-001 providers | **Split + New** | **New:** why a class receives dependencies instead of creating them, shown with a stateless service such as a logger. Shared-state services wait for unit 005. |

### 003 - Signals & Data Binding

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - How Angular Updates the Screen | I-004 | **Trim** | Cut *Where This Is Heading*. End by pointing to signals. |
| 002 - Signals | F-005 sections `signal()`, `computed()`, `effect()`, *Signals vs. Plain Properties* | **Split** | `input()`/`output()`/`model()` move to 005/001. The change-detection, zoneless, OnPush and DevTools sections move to 006/002. |
| 003 - Data Binding | F-003 | **Rewrite** | Examples bind signals instead of plain properties, including `[(ngModel)]` on a `WritableSignal`. *Class and Style Bindings* moves to 004/002. Keep *Key Modifiers* and *Attribute Binding* from the old notes. |

### 004 - Control Flow, Directives & Pipes

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Built-in Control Flow | F-009 | **Trim** | Cut *Migrating From the Old Syntax*. Reduce *Why Angular Replaced the Structural Directives* to an "In older code" callout covering `*ngIf`/`*ngFor`. |
| 002 - Attribute Directives | F-003 *Class and Style Bindings* + F-008 | **Merge + Trim** | Class and style bindings first, then a custom attribute directive using `host`. Keep *Components Are Directives With a Template*. Cut `ngClass`/`ngStyle`, the structural-directive sections, and `ElementRef` as the main approach. Mention `@HostBinding`/`@HostListener` in one line. |
| 003 - Pipes | F-010 | **Trim** | Cut impure pipes. Keep one paragraph on pure pipes (why mutating an array doesn't re-run a pipe). The `async` section moves to 008/001. |

### 005 - Component Communication & Services

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Inputs, Outputs & Models | F-004 + F-005 `input()`/`output()`/`model()` | **Rewrite** | Signal-first. Keep *Unidirectional Data Flow* and *Why a Child Shouldn't Mutate a Parent's Object* (strong existing material). `@Input()`/`@Output()` become an "In older code" callout. |
| 002 - Content Projection | F-004 *Content Projection* | **Move** | Already covers multi-slot projection with `select`. |
| 003 - Services & Shared State | F-006 *Separation of Concerns*, *Services as the Home for Shared State* | **Split + New** | **New:** an opening that shows passing data through several layers becoming burdensome, before the service solves it. |
| 004 - The Injector Hierarchy | F-006 *Other Provider Scopes* | **Expand + New** | Root vs. component vs. route-level providers. **New:** injection tokens. Salvage the "each component gets its own instance" trap from the Services guided example (ANG-GCE-SERVICES). |

### 006 - Lifecycle & Change Detection

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Lifecycle Hooks | F-011 | **Trim** | Keep `ngOnInit`, `ngOnDestroy`, `DestroyRef`, `ngAfterViewInit`. `ngOnChanges` becomes a callout with its signal alternative. Reduce the remaining hooks to one list. `takeUntilDestroyed` moves to 008/001, with a pointer from here. |
| 002 - Change Detection | F-005 *How Signals Change Change Detection*, *Zoneless Angular*, *OnPush*, *DevTools* | **Split + Rewrite** | **Fix the outdated claim** that "Zone.js remains the default" and state the Angular 22 defaults (outline change 5). Keep the DevTools section, which isn't in the outline. |

### 007 - Routing

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Routes & Navigation | F-013 | **Move** | Covers everything the outline lists. Keep *Query Parameters* and *Child Routes*, kept short. |
| 002 - Lazy Loading | F-013 line 386 (one sentence) | **New** | `loadComponent`, plus `loadChildren` by name. Show the new chunk in `ng build` output, pointing back to 001/005. |
| 003 - Route Guards | F-014 | **Move** | Keep *Guards Are UX, Not Security*. Add the routing guided example's "three guard styles, only the `CanActivateFn` signature matters" point, if it isn't there already. |

### 008 - RxJS *(mostly new)*

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Observables & Subscriptions | F-012 *Observables vs. Promises*, *subscribe() vs. the async Pipe*; F-010 `async`; F-011 `takeUntilDestroyed` | **Merge + New** | **New:** observables vs. signals, why leaked subscriptions matter, creating streams with `of`/`interval`. |
| 002 - Operators | none | **New** | `pipe()`, `map`, `catchError`, `switchMap`. |
| 003 - Subjects | none | **New** | `Subject`, `BehaviorSubject`, and the BehaviorSubject-in-a-service pattern that associates will see in pre-signals code. |
| 004 - Signal Interop | F-012 *toSignal()* + the one-line `toObservable()` mention | **Expand** | `toSignal()` options and `toObservable()` with a real use. |

### 009 - HttpClient

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Making Requests | F-012 `provideHttpClient()`, `get<T>()`, *The Other Verbs*, *post() Is Lazy Too* | **Split + Expand** | Expand PUT and DELETE beyond one-liners. Remove the observable introduction, which now lives in unit 008. |
| 002 - Errors & Async State | F-012 *Basic Error Handling*, *Why Async Data Changes How Templates Render*, *resource()* | **Split + Rewrite** | Errors use `catchError` from unit 008. Moving data into signals uses `toSignal()`, and also `httpResource()` because resources are stable in Angular 22. |
| 003 - Interceptors | none | **New** | `withInterceptors()`, a functional `HttpInterceptorFn`, an auth-header example and an error-logging example. |

### 010 - Forms

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Template-Driven Forms | F-007 *Template-Driven Forms*, *The Shared Vocabulary*, *Showing Errors Only After Touched* | **Split** | Form state, touched-gated errors and submitting are taught here first. |
| 002 - Reactive Forms | F-007 *Reactive Forms*, *Built-in Validators* | **Split + New** | **New:** custom validators, which replace the "Advanced topic" line. |
| 003 - Signal Forms | F-007 *Signal Forms*, *Which to Choose* | **Split + Update** | Update the stability wording for Angular 22 (D2). |

### 011 - Testing *(all new)*

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Running Tests with Vitest | none | **New** | `ng test`, spec anatomy, `describe`/`it`/`expect`. |
| 002 - Testing Components | none | **New** | `TestBed`, `ComponentFixture`, querying the DOM, triggering events, waiting for stability in a zoneless app. |
| 003 - Testing Services & HTTP | none | **New** | Service specs, test doubles via providers, `provideHttpClientTesting()` + `HttpTestingController`. |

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

---

## 5. Labs

| Existing lab | New home | Action |
|---|---|---|
| Components | 002/001 | **Keep.** Plain properties are correct here because signals come in unit 003. Edit cross-references only. |
| Data Binding | 003/003 | **Rewrite** signal-first. Absorb the `signal()`, `.set()`, `.update()` and `computed()` steps from the Signals lab. |
| Signals | none | **Retire.** It converts decorator code to signals, which has no purpose once signals come first. Its steps are split between the Data Binding and Parent-Child labs. |
| Parent-Child Communication | 005/001 | **Rewrite** with `input()`/`output()`/`model()` from the start. The Signals lab's finished state is roughly the target. |
| Services | 005/003 | **Keep.** It already uses signals. Edit cross-references. |
| Built-in Control Flow | 004/001 | **Keep.** Small edit: hold the list in a signal. |
| Pipes | 004/003 | **Keep.** Edit cross-references. |
| Lifecycle Hooks | 006/001 | **Edit.** Replace the `@Input()` with `input()`. Replace the `ngOnChanges` section with its signal alternative. Add a `DestroyRef` variant of the cleanup step. |
| HttpClient | 009/001–002 | **Rework for D4.** Add PUT and DELETE against the mock API. Error handling uses `catchError`. Optionally add an interceptor step at the end. |
| Navigation and Routing | 007/001 | **Rework the starter.** It currently ships with `provideHttpClient()` and a `catchError` reference, but HTTP now comes two units later. Replace that with a service that holds hardcoded data in a signal. Add a lazy-loading step. |
| Route Guards | 007/003 | **Rework the starter.** It ships with the Routing lab's finished state, so it inherits the same HTTP problem and the same fix. |

**New labs needed** (scope to be set in the outline per the `outline` skill's four fields): Attribute Directives (004/002), RxJS (008), Forms (010), Testing (011). Optional: Lazy Loading as part of the Routing lab, and Interceptors as part of the HttpClient lab.

**All labs:** bump to the D1 version pin; remove "Lab N" headings and references (D5); confirm `npm install && ng build` succeeds.

---

## 6. Guided Examples

| Example | Disposition |
|---|---|
| Hello World (ANG-GCE-HELLO, Angular 17) | Archive. Covered by the CLI notes and a live `ng new`. |
| Modules (ANG-GCE-MODULES, Angular 17) | Archive. Modules are cut. |
| Data Binding (ANG-GCE-DATABINDING, Angular 17) | Archive. Superseded by the rewritten Data Binding lab. |
| Services (ANG-GCE-SERVICES, Angular 17) | Archive. **Salvage** the component-provider trap into 005/004. |
| Directives (ANG-GCE-DIRECTIVES, Angular 17) | Delete. It's an empty CLI scaffold. |
| Routing & Guards (ANG-GCE-ROUTING, Angular 17) | Archive. **Salvage** the three-guard-styles point into 007/003. |
| Signals (ANG-GCE-SIGNALS, Angular 21, incomplete) | Archive. |

If instructors want live walkthroughs, the `demos` skill writes them from the new notes, which avoids maintaining a second set of projects.

---

## 7. Execution Phases

### Phase 0 — Safety net
The workspace is **not a git repository**, so the moves in Phase 2 can't be undone. Run `git init`, add a `.gitignore` for `node_modules/`, and commit the current state.
*Exit:* a clean commit of the pre-migration tree.

### Phase 1 — Decisions and outline
Lock D1–D6. Apply §2 to the outline, including the topic lists from §3.
*Exit:* the outline lists every unit and topic by its final folder name.

### Phase 2 — Restructure only
Create all eleven unit folders and their topic folders. Move each notes file and lab to its primary destination, unedited. Where a file is **Split**, copy it to every destination, to be trimmed in Phase 3. Archive the guided examples (D3). Remove the emptied `001 - Intro` and `002 - Fundamentals` folders.
Keeping this phase free of content edits means every later change can be reviewed as a diff against the original text.
*Exit:* every old file is accounted for in §3, §5 or §6, and nothing remains in the old folders.

### Phase 3 — Unit by unit, in teaching order
Bring each unit to a teachable state (notes and labs) before starting the next. That way a cohort can start on the finished units while later ones are still in progress. For each unit:

1. Trim, merge or rewrite the moved notes per §3 (`notes` skill style).
2. Write the **New** sections and topics.
3. Add the D6 callouts where §3 calls for them.
4. Rework or create labs per §5 (`labs` skill).
5. Fix the cross-references in §8 that belong to this unit.

Units 008 and 011 are the largest pieces of new writing. Unit 003 and the Parent-Child lab are the largest rewrites.

### Phase 4 — Navigation
Regenerate the subject README recursively with the `navigation` skill (subject level, `--recursive`). This needs D3 done, because the script stops if any topic still contains `Guided Examples/`.

### Phase 5 — Verification
See the checklist in §9.

---

## 8. Known Cross-References to Fix

**"Advanced topic" pointers.** These now point at units that exist:
- Building & the Bundle, line 202
- Services & DI, line 263 → 005/004
- Forms, line 212 → 010/002 (custom validators)
- HTTP & Async Data, lines 34 and 348 → 009/003 (interceptors)
- Routing & Navigation, line 386 → 007/002 (lazy loading)

**Lab-to-lab references.** About 30 "Lab N" references across the lab READMEs (D5). The ones that also embed outdated assumptions:
- Signals lab: built entirely on "Lab 3's finished state" (retired).
- Lifecycle lab, line 34: explains `ngOnChanges` as "decorator-era", relative to Lab 4.
- Routing lab, lines 24 and 265: rely on HttpClient and `catchError`.
- Route Guards lab, line 23: ships with the Routing lab's finished state.

**Root README.** Its coverage table, lab summaries and gaps list move into the outline (§2, item 10) before the navigation skill overwrites the file.

---

## 9. Verification Checklist

- [ ] Every bullet in the revised outline maps to a section heading in some topic's notes
- [ ] No notes or lab uses a concept before the unit that teaches it (watch for HTTP, RxJS and `input()` appearing early)
- [ ] No "Advanced topic" or "Lab N" strings remain
- [ ] Every legacy form appears only inside an "In older code" callout
- [ ] Every lab: `npm install && ng build` succeeds on the D1 version pin, and each README step produces what it says it will
- [ ] Version-dependent claims (zoneless default, OnPush default, signal forms and `httpResource` stability, Vitest default) checked against angular.dev
- [ ] The navigation script runs clean at subject level, recursively
