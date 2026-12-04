# Answer Key: Testing

## 001 - Running Tests with Vitest

**Q1:** A test suite passes before a change and still passes after it. What does that tell us about the change, and what doesn't it?

**A:** It tells us the change didn't break any **behavior the tests cover**: every checked input still produces its expected output. It says nothing about behavior no test checks, and nothing about whether the new behavior the change adds is correct, unless a test was written for it. A passing suite is evidence in proportion to what it covers, not a guarantee that the app works.

Discussion point: this is why a failing test is the more informative result. It names the exact behavior that broke (the `describe` and `it` names form a sentence) and the line that checked it.

---

**Q2:** Why does Vitest report a spec file with no tests in it as a failure rather than a pass?

**A:** A file with no tests checks nothing, so passing it would report success for code that was never verified. Failing it (`No test suite found in file`, or `No test found in suite CourseList` for an empty `describe`) makes a forgotten or emptied spec visible in the run instead of silently counting as green.

Discussion point: the same logic applies inside a test. An `it` with no failed `expect` passes, so a test that asserts nothing gives false confidence. Every test should check something.

---

**Q3:** Why does `toBe` fail for two arrays with the same contents, when `toEqual` passes?

**A:** **`toBe`** compares **identity** with `Object.is`: it passes only if both sides are the very same object. Two separately created arrays are different objects even with identical elements. **`toEqual`** compares **contents**, property by property and element by element.

```typescript
expect(service.sortByStartDate([typescript, angular])).toBe([angular, typescript]);    // fails
expect(service.sortByStartDate([typescript, angular])).toEqual([angular, typescript]); // passes
```

Vitest's failure message even notes that the two values "serialize to the same string". Rule of thumb: `toBe` for strings, numbers and booleans; `toEqual` for objects and arrays.

---

**Q4:** Why should each `it` check one behavior, with a name that reads as a sentence about it?

**A:** The test's name is what a failure reports, joined to its `describe` names: "seatLabel uses the singular for one seat". When a test checks one behavior and its name states that behavior, a failure tells us **what broke** before we open any code. A test that checks several things, or is named for mechanics ("test 3", "calls sort"), reports a failure we have to investigate just to understand.

Discussion point: read top to bottom, a well-named suite (`--reporters verbose`) describes what the code does.

---

**Q5:** Why should every test get its own fresh setup from `beforeEach`, rather than sharing objects with the tests before it?

**A:** Tests that share state become **order-dependent**: one test's changes leak into the next, so a test can pass or fail depending on which tests ran before it, or start failing when an unrelated test is added. **`beforeEach`** runs before every test in its `describe`, so each test starts from the same known state and can be read, run and debugged on its own.

```typescript
beforeEach(() => {
  enrollments = TestBed.inject(Enrollments); // a new instance for every test
});
```

---

## 002 - Testing Components

**Q1:** Why does a component test check the rendered DOM rather than the values in the component's signals?

**A:** The DOM is what the **user sees**, and it's where template bugs show up: a signal can hold the right array while the template renders the wrong thing, and only a DOM check catches that. Testing through the DOM also ties the test to behavior rather than implementation, so it keeps passing when the class's internals are refactored and fails only when the visible result changes. And in practice the members a template uses are `protected`, so TypeScript doesn't let a spec read them anyway.

---

**Q2:** What does `TestBed` provide that a component needs before it can render?

**A:** An **Angular environment**: something to compile the component and its template, an **injector** to supply its dependencies, a host element in the simulated document to render into, and **change detection** to run its bindings. `configureTestingModule()` sets it up much as `app.config.ts` sets up the app (`imports` for the component, `providers` for its dependencies), and it's rebuilt for every test, so tests don't share instances.

```typescript
await TestBed.configureTestingModule({
  imports: [CourseList],
  providers: [{ provide: CourseService, useValue: courseService }],
}).compileComponents();
```

---

**Q3:** Right after `TestBed.createComponent()`, the table has no rows. Why, in a zoneless app?

**A:** In a **zoneless** app nothing runs change detection automatically the moment something happens; it's **scheduled** to run shortly afterwards. `createComponent()` creates the component and the template's plain elements, but its bindings and control flow, such as `@for`, haven't run, and neither has `ngOnInit`, so there's no data and no rows. **`await fixture.whenStable()`** waits until Angular has finished its pending work, including that first render.

Discussion point: removing the `whenStable()` from a component spec's `beforeEach` fails a row count with `expected +0 to be 2`, and leaves a text check reading an empty paragraph.

---

**Q4:** After a test clicks a button, the click handler has already run. Why must the test still `await fixture.whenStable()` before reading the DOM?

**A:** The handler updating a signal **schedules** change detection; it doesn't re-render the template on the spot. Between `click()` and the next change detection, the component's state is new but the **DOM is stale**. A mock's `toHaveBeenCalledWith()` passes at that point, because the handler ran, but a DOM check sees the old values (`expected 2 to be 1`).

```typescript
button.click();
await fixture.whenStable();   // let the view catch up
expect(el.querySelectorAll('tbody tr').length).toBe(1);
```

Discussion point: the rule is to `await fixture.whenStable()` after creating the component and after every change, before reading the DOM. Older specs call `fixture.detectChanges()`, which also updates the view.

---

## 003 - Testing Services and HTTP

**Q1:** Why do we get a service in a test with `TestBed.inject()` rather than creating it with `new`?

**A:** A service that calls **`inject()`** can only be created inside an **injection context**. `new CourseService()` runs `inject(HttpClient)` outside one and throws `NG0203`. **`TestBed.inject()`** creates the service through the test's injector, so its dependencies are resolved (and can be replaced through `providers`), and `TestBed` being rebuilt per test means each test gets a fresh instance.

Discussion point: for a service with no dependencies, `new` works, but `TestBed.inject()` works for every service, so it's the consistent habit.

---

**Q2:** What goes wrong when a component test uses a service that sends real HTTP requests?

**A:** The test stops being a unit test of the component:

- It **depends on a server**: it passes only while the API is running.
- Its **results depend on the server's data** (`expected 5 to be 2` when the test expected two courses).
- It can **change real data**: a click test that removes or enrolls acts on the real server.
- A failure **doesn't say whether the component or the server** was at fault.

A **test double** in place of the service removes all four problems.

---

**Q3:** How does a test double supplied with `{ provide, useValue }` reach the component under test?

**A:** Through **dependency injection**. The provider object registers the double under the **token** `CourseService` in the test's injector. When the component runs `inject(CourseService)`, the injector hands it the double instead of creating the real service. The component's code is unchanged; only what it receives is different.

```typescript
providers: [{ provide: CourseService, useValue: courseService }],
```

Discussion point: `useValue` isn't type-checked against the class. A double missing a method the component calls produces an unhandled `TypeError: … is not a function` at runtime, which fails the run.

---

**Q4:** What does wrapping a double's methods in `vi.fn()` let a test check that the rendered DOM can't?

**A:** **What the component asked its dependency to do.** A `vi.fn()` mock function runs the implementation we give it and **records every call** and its arguments, so the test can assert on the interaction: `toHaveBeenCalled()`, `toHaveBeenCalledTimes(n)`, `toHaveBeenCalledWith(...args)`. The DOM shows the result, a row disappearing, but not whether the component asked the service to delete the *right* course.

```typescript
expect(courseService.remove).toHaveBeenCalledWith(101);
```

---

**Q5:** Why create a double inside `beforeEach` rather than once for the whole spec file?

**A:** Mock functions **accumulate calls**. A double shared across tests carries the calls made in earlier tests, so `toHaveBeenCalled()` can pass in a test that never triggered the call, and `toHaveBeenCalledTimes(1)` can fail in one that did. Creating it in `beforeEach` gives every test new mock functions with empty call records, keeping the tests independent.

---

**Q6:** How do we decide which dependencies to replace with doubles, and which to leave real?

**A:** Replace what **crosses a boundary** or is slow, unpredictable or expensive to set up: the network, the clock, browser storage. Keep simple, in-memory dependencies real, such as a signal-based `Enrollments` service. Using the real one exercises it along the way, and a double would only make the test less realistic and add code to maintain.

Discussion point: the aim is a test that's fast, deterministic and independent of outside systems, not one where every dependency is fake.

---

**Q7:** Why must `provideHttpClientTesting()` come after `provideHttpClient()` in the providers list?

**A:** `provideHttpClient()` sets up the client, including the **backend** that actually sends requests. **`provideHttpClientTesting()`** replaces that backend with one that holds requests in memory. When two providers supply the same token, the later one wins, so the testing backend has to come second. In the other order the real backend wins, requests go out to the network, and `expectOne()` reports `found none`.

---

**Q8:** Why can an HTTP test check what the subscriber received on the line right after `flush()`, without waiting?

**A:** With the testing backend, **`flush()` delivers the response synchronously**: it emits the body to the observable, which runs the service's operators (such as a `map` that sorts) and the subscriber, all before `flush()` returns. There's no real network, so nothing is asynchronous.

```typescript
req.flush([testing, angular]);
expect(result).toEqual([angular, testing]);   // already set
```

Discussion point: the request itself also needs a subscriber first. HTTP observables are lazy, so `expectOne()` finds nothing if the test forgot to subscribe.

---

**Q9:** What does `httpTesting.verify()` in `afterEach` catch that the test's own assertions might not?

**A:** **Requests that were sent but never answered.** A test asserts on the requests it expects; `verify()` fails the test if any other request is still pending (`Expected no open requests, found 1: GET …`), such as a duplicate call or a request the code shouldn't have made. Putting it in `afterEach` applies the check to every test in the `describe` without repeating it.
