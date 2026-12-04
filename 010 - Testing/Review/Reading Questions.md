# Reading Questions: Testing

## 001 - Running Tests with Vitest

1. A test suite passes before a change and still passes after it. What does that tell us about the change, and what doesn't it?
2. Why does Vitest report a spec file with no tests in it as a failure rather than a pass?
3. Why does `toBe` fail for two arrays with the same contents, when `toEqual` passes?
4. Why should each `it` check one behavior, with a name that reads as a sentence about it?
5. Why should every test get its own fresh setup from `beforeEach`, rather than sharing objects with the tests before it?

## 002 - Testing Components

1. Why does a component test check the rendered DOM rather than the values in the component's signals?
2. What does `TestBed` provide that a component needs before it can render?
3. Right after `TestBed.createComponent()`, the table has no rows. Why, in a zoneless app?
4. After a test clicks a button, the click handler has already run. Why must the test still `await fixture.whenStable()` before reading the DOM?

## 003 - Testing Services and HTTP

1. Why do we get a service in a test with `TestBed.inject()` rather than creating it with `new`?
2. What goes wrong when a component test uses a service that sends real HTTP requests?
3. How does a test double supplied with `{ provide, useValue }` reach the component under test?
4. What does wrapping a double's methods in `vi.fn()` let a test check that the rendered DOM can't?
5. Why create a double inside `beforeEach` rather than once for the whole spec file?
6. How do we decide which dependencies to replace with doubles, and which to leave real?
7. Why must `provideHttpClientTesting()` come after `provideHttpClient()` in the providers list?
8. Why can an HTTP test check what the subscriber received on the line right after `flush()`, without waiting?
9. What does `httpTesting.verify()` in `afterEach` catch that the test's own assertions might not?
