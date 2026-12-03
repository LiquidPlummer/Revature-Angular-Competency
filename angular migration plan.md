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

### 001 - CLI & Hello World

| New topic | Source | Action | Notes |
|---|---|---|---|
| 000 - TypeScript for Angular *(pre-read)* | I-003 | **Trim** | Shorten *Constructor Parameter Properties*, because `inject()` replaces most constructor injection. |
| 001 - What Angular Is | I-001 | **Trim** | Keep the SPA model and framework vs. library. Cut version history. Keep *Reading Version-Specific Docs* as one paragraph. |
| 002 - The Angular CLI | I-002 | **Split** | Keep install, `ng new` prompts, `ng serve`, `ng generate`, `ng build`. Add the `ng test` bullet. *What a Component Folder Contains* and *Inline Templates* move to 002/001. |
| 003 - Project Anatomy & Bootstrapping | I-002 *Project Anatomy* + F-001 | **Merge + Trim** | Startup sequence, `app.config.ts`, the `provide*()` pattern. Reduce the NgModule history to an "In older code" callout. Keep a short *Organizing an Application as It Grows*. |
| 004 - Building the App | I-005 | **Trim** | Keep what's in `dist/`, serve vs. build, AOT (one paragraph), reading chunk names (unit 007's lazy loading points back here), and static hosting. Cut budgets, source maps, and minification detail. |

### 002 - Components & Dependency Injection

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Components | F-002 + I-002 *component folder / inline templates* | **Move + Merge** | Already matches the outline, including encapsulation. Lab: Components (§5). |
| 002 - Content Projection | F-004 *Content Projection* | **Move** | Moved here from unit 005 (§2 item 3). Already covers multi-slot projection with `select`. |
| 003 - Dependency Injection | F-006 *@Injectable*, *inject()*, *Where inject() Is Allowed*, *How Angular Resolves a Dependency*; F-001 providers | **Split + New** | **New:** why a class receives dependencies instead of creating them, shown with a stateless service such as a logger. Shared-state services wait for unit 005. |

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
| 002 - Services & Shared State | F-006 *Separation of Concerns*, *Services as the Home for Shared State* | **Split + New** | **New:** an opening that shows passing data through several layers becoming burdensome, before the service solves it. |
| 003 - The Injector Hierarchy | F-006 *Other Provider Scopes* | **Expand + New** | Root vs. component-level providers. **New:** injection tokens. Salvage the "each component gets its own instance" trap from the Services guided example (ANG-GCE-SERVICES). |

### 006 - Lifecycle & Change Detection

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Lifecycle Hooks | F-011 | **Trim** | Keep `ngOnInit`, `ngOnDestroy`, `DestroyRef`, `ngAfterViewInit`. `ngOnChanges` becomes a callout with its signal alternative. Reduce the remaining hooks to one list. `takeUntilDestroyed` moves to 008/001, with a pointer from here. |
| 002 - Change Detection | F-005 *How Signals Change Change Detection*, *Zoneless Angular*, *OnPush*, *DevTools* | **Split + Rewrite** | **Fix the outdated claim** that "Zone.js remains the default" and state the Angular 22 defaults (outline change 5). The existing *OnPush* section presents it as an opt-in, so reframe it as the default and explain when it re-checks a component: an input changes, a signal it reads updates, or an event fires inside it. Point back to 005/001's *Why a Child Shouldn't Mutate a Parent's Object*, because under OnPush that mutation is exactly what fails to update the view. Keep the DevTools section, which isn't in the outline. |

### 007 - Routing

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Routes & Navigation | F-013 | **Move** | Covers everything the outline lists. Keep *Query Parameters* and *Child Routes*, kept short. |
| 002 - Lazy Loading | F-013 line 386 (one sentence) | **New** | `loadComponent`, plus `loadChildren` by name. Show the new chunk in `ng build` output, pointing back to 001/004. |
| 003 - Route Guards | F-014 | **Move** | Keep *Guards Are UX, Not Security*. Add the routing guided example's "three guard styles, only the `CanActivateFn` signature matters" point, if it isn't there already. |

### 008 - HttpClient *(RxJS merged in)*

| New topic | Source | Action | Notes |
|---|---|---|---|
| 001 - Observables for HTTP | F-012 *Observables vs. Promises*, *Lazy Is the Part That Surprises People*, *subscribe() vs. the async Pipe*, *toSignal()*; F-010 `async`; F-011 `takeUntilDestroyed` | **Merge + New** | Only what HTTP code needs: what an observable is, lazy until subscribed, `subscribe()` / `async` / `toSignal()`, `pipe()` with `map` and `catchError`, and one line on `takeUntilDestroyed`. **New:** a short `pipe()`/`map` section. A `BehaviorSubject`-in-a-service "In older code" callout. |
| 002 - Making Requests | F-012 `provideHttpClient()`, `get<T>()`, *The Other Verbs*, *post() Is Lazy Too* | **Split + Expand** | Add starting the Course API (§11). Expand PUT and DELETE beyond one-liners. |
| 003 - Errors & Async State | F-012 *Basic Error Handling*, *Why Async Data Changes How Templates Render*, *resource()* | **Split + Rewrite** | Errors use `catchError` from 008/001. Moving data into signals uses `toSignal()`, plus `httpResource()`. |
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
- RxJS beyond HTTP: `switchMap` and other operators, Subjects as a topic, `toObservable()`, creating streams with `of`/`interval`
- Route-level providers

---

## 5. Labs

Labs live in the unit's `Labs/` folder (D8). In the table below, "New home" gives the unit and the notes topic each lab pairs with.

| Existing lab | New home | Action |
|---|---|---|
| Components | 002/001 | **Keep.** Plain properties are correct here because signals come in unit 003. Edit cross-references only. |
| Data Binding | 003/003 | **Rewrite** signal-first. Absorb the `signal()`, `.set()`, `.update()` and `computed()` steps from the Signals lab. |
| Signals | none | **Retire.** It converts decorator code to signals, which has no purpose once signals come first. Its steps are split between the Data Binding and Parent-Child labs. |
| Parent-Child Communication | 005/001 | **Rewrite** with `input()`/`output()`/`model()` from the start. The Signals lab's finished state is roughly the target. |
| Services | 005/002 | **Keep.** It already uses signals. Edit cross-references. |
| Built-in Control Flow | 004/001 | **Keep.** Small edit: hold the list in a signal. |
| Pipes | 004/003 | **Extend into "Pipes & Directives".** Add a short custom attribute directive at the end, in place of a separate Directives lab. The outline pairs a custom pipe with a custom directive, and three labs would push unit 004 well past its budget (§10). Edit cross-references. |
| Lifecycle Hooks | 006/001 | **Edit.** Replace the `@Input()` with `input()`. Replace the `ngOnChanges` section with its signal alternative. Add a `DestroyRef` variant of the cleanup step. |
| HttpClient | 008/001–003 | **Rework for D4.** Replace `public/courses.json` with calls to the Course API (§11). Add PUT and DELETE. Practice `subscribe()`, `toSignal()`, and `pipe()` with `map` and `catchError`, since there's no separate RxJS lab. No interceptor step. |
| Navigation and Routing | 007/001 | **Rework the starter.** It currently ships with `provideHttpClient()` and a `catchError` reference, but HTTP now comes in the next unit. Replace that with a service that holds hardcoded data in a signal. No lazy-loading step. |
| Route Guards | 007/003 | **Rework the starter.** It currently ships with the Routing lab's finished state, which breaks the rule that labs stand alone, and it brings the same HTTP problem with it. Give it its own small routed starter (see the outline). |

**New labs needed** (scoped in the outline): Forms (009, template-driven) and Testing (010). Each new lab is about 60–75 minutes (10–12 steps).

**All labs:** bump to the D1 version pin; remove "Lab N" headings and references (D5); confirm `npm install && ng build` succeeds.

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
| Routing & Guards (ANG-GCE-ROUTING, Angular 17) | The point that there are three guard styles but only the `CanActivateFn` signature matters. It goes into the unit 007 GCE and into 007/003's notes. |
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
- The root `README.md` still describes the old structure, and its links are broken. It gets replaced later (§8).

### Phase 3 — Unit by unit, in teaching order
Bring each unit to a teachable state (notes, GCE and labs) before starting the next. That way a cohort can start on the finished units while later ones are still in progress. For each unit:

1. Trim, merge or rewrite the moved notes per §3 (`notes` skill style). Merge in any `(merge from …)` file, then delete it.
2. Write the **New** sections and topics.
3. Add the D6 callouts where §3 calls for them.
4. Build the unit's GCE from the finished notes, per §6 (`gce` skill).
5. Rework or create labs per §5 (`labs` skill).
6. Fix the cross-references in §8 that belong to this unit.

Write the `gce` skill (§6) before starting unit 001. **Build the Course API (§11) before starting unit 008**; it can be done any time before that, in parallel with the earlier units. Unit 010 (Testing) is the largest piece of new writing. Unit 003 and the Parent-Child lab are the largest rewrites.

### Phase 4 — Verification
See the checklist in §9.

---

## 8. Known Cross-References to Fix

**"Advanced topic" pointers.** These now point at units that exist:
- Building & the Bundle, line 202
- Services & DI, line 263 → 005/003
- Forms, line 212 → 009/002 (custom validators)
- HTTP & Async Data, lines 34 and 348 → 008/004 (interceptors)
- Routing & Navigation, line 386 → 007/002 (lazy loading)

**Lab-to-lab references.** About 30 "Lab N" references across the lab READMEs (D5). The ones that also embed outdated assumptions:
- Signals lab: built entirely on "Lab 3's finished state" (retired).
- Lifecycle lab, line 34: explains `ngOnChanges` as "decorator-era", relative to Lab 4.
- Routing lab, lines 24 and 265: rely on HttpClient and `catchError`.
- Route Guards lab, line 23: ships with the Routing lab's finished state.

**Root README.** Its coverage table, lab summaries and gaps list move into the outline (§2, item 10) before the README is replaced.

---

## 9. Verification Checklist

- [ ] Every bullet in the revised outline maps to a section heading in some topic's notes
- [ ] No notes or lab uses a concept before the unit that teaches it (watch for HTTP, RxJS and `input()` appearing early)
- [ ] No "Advanced topic" or "Lab N" strings remain
- [ ] Every legacy form appears only inside an "In older code" callout
- [ ] Every lab: `npm install && ng build` succeeds on the D1 version pin, and each README step produces what it says it will
- [ ] The Course API starts from a fresh clone with one command, and every lab and GCE that calls it works against it
- [ ] Re-estimate each unit from its finished notes, GCE and labs. The subject total stays at or under about 40 hours (§10).
- [ ] Every unit has exactly one GCE (D3a). Each one builds on Angular 22, follows its unit's notes, and uses nothing taught later.
- [ ] `_archive/` is deleted
- [ ] Version-dependent claims (zoneless default, signal forms and `httpResource` stability, Vitest default) checked against angular.dev. The OnPush default is already verified.

---

## 10. Time Budget

The whole subject is sized to about **40 hours** (D7). Units are lessons, not days. Trainers group them into days as they see fit and can run over where a cohort needs it.

**Per-unit time.** These are rough planning figures, to be checked against real delivery:

| Piece | Rough time |
|---|---|
| Notes | about 20 minutes per 3,000 words (technical reading with code) |
| GCE | 30–45 minutes |
| Lab | 60–90 minutes for the existing 12–16-step labs; new labs aim for 60–75 |
| Review | 15–20 minutes |

**Estimate after the changes in §2–§6:**

| Unit | Labs | Estimate |
|---|---|---|
| Pre-read: TypeScript for Angular | — | ~1 h |
| 001 - CLI & Hello World | none (the GCE is the hands-on part) | ~2 h |
| 002 - Components & DI | Components | ~3 h |
| 003 - Signals & Data Binding | Data Binding | ~3.5 h |
| 004 - Control Flow, Directives & Pipes | Control Flow; Pipes & Directives | ~4 h |
| 005 - Component Communication & Services | Parent-Child; Services | ~4 h |
| 006 - Lifecycle & Change Detection | Lifecycle | ~2.5 h |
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
