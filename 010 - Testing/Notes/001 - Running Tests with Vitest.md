# Running Tests with Vitest

A **unit test** is a small piece of code that runs one part of our application, such as a function, a service or a component, and checks that it behaves the way we expect. Each test answers one narrow question ("does a course with no seats show as Full?") in milliseconds, without a browser window and without clicking through the app.

What tests buy us is confidence when we change code. A suite that passes before a change and still passes after it tells us the change didn't break any behavior the tests cover, and a failing test names the behavior that broke.

---

## `ng test` and Vitest

Every Angular CLI project comes ready to test. `ng generate` creates a **spec file** next to each component, service or pipe it generates, named after it with `.spec.ts` (`course-list.spec.ts` sits beside `course-list.ts`), and `ng new` creates `app.spec.ts` for the root component. **`ng test`** finds every spec file and runs it:

```bash
ng test
```

*Builds the spec files and runs every test with Vitest, then keeps watching for changes.*

The tests run on **Vitest**, the test runner Angular CLI projects use by default. `ng test` first builds the specs the same way `ng build` builds the app, then hands them to Vitest, which runs them in **Node.js** rather than in a browser. A library called **jsdom** gives the tests a simulated `document`, so components can render and their elements can be queried and clicked. Because nothing launches a real browser, a run takes a second or two.

Like `ng serve`, `ng test` keeps running and reruns the tests whenever we save a file, which makes it a good companion while we write code. Two options are worth knowing:

```bash
ng test --watch=false
ng test --include src/app/seat-label.spec.ts
```

*Running every test once and exiting, and running only one spec file.*

`--watch=false` is how tests run in a build pipeline, where nothing should wait for file changes. `--include` narrows a run to one file (or a folder) while we work on it.

### Reading the Results

Vitest ends every run with a summary, such as `Tests  12 passed (12)`. When a test fails, Vitest names it by the path through its groups, shows what was expected and what was received, and points at the line that checked it:

```text
 FAIL  src/app/seat-label.spec.ts > seatLabel > uses the plural for several seats
AssertionError: expected '2 seats left' to be '2 seat left' // Object.is equality

Expected: "2 seat left"
Received: "2 seats left"

 ❯ src/app/seat-label.spec.ts:13:26
```

*A failing test. The message alone says which behavior broke, what the code produced, and where the check is.*

A failure means the code and the test disagree, and either can be the one that's wrong. Here the code is right and the test expected a typo. Reading the Expected and Received lines before touching anything usually settles which.

---

## Spec Anatomy: `describe`, `it` and `expect`

Here's a small function from a course catalog, and a spec for it:

```typescript
export function seatLabel(seatsLeft: number): string {
  if (seatsLeft === 0) {
    return 'Full';
  }
  return seatsLeft === 1 ? '1 seat left' : `${seatsLeft} seats left`;
}
```

*`seat-label.ts`: the text the catalog shows for a course's remaining seats.*

```typescript
import { seatLabel } from './seat-label';

describe('seatLabel', () => {
  it('says Full when no seats are left', () => {
    expect(seatLabel(0)).toBe('Full');
  });

  it('uses the singular for one seat', () => {
    expect(seatLabel(1)).toBe('1 seat left');
  });

  it('uses the plural for several seats', () => {
    expect(seatLabel(12)).toBe('12 seats left');
  });
});
```

*`seat-label.spec.ts`: three tests, each checking one behavior.*

Three functions make up every spec:

- **`describe(name, fn)`** groups related tests, usually all the tests for one function, service or component, named after it. Groups can nest, for example one `describe` per method inside the service's `describe`.
- **`it(name, fn)`** is a single test. Its name completes a sentence beginning with the group's name ("seatLabel says Full when no seats are left"), and that sentence is what a failure reports, so it should state the behavior, not the mechanics.
- **`expect(actual)`** starts an assertion, and a **matcher** finishes it. `expect(seatLabel(0)).toBe('Full')` passes if the two are equal and fails the test if not.

`describe`, `it` and `expect` aren't imported. The project's `tsconfig.spec.json` lists `vitest/globals` in its `types`, which makes Vitest's functions available in every spec file.

A test that contains no failed `expect` passes, which is why each `it` should check something. A spec file with no tests at all doesn't pass quietly: Vitest reports `No test suite found in file`, so a forgotten spec shows up as a failure.

### Matchers

The matcher decides what "as expected" means:

| Matcher | Passes when |
|---|---|
| `toBe(value)` | The value is identical: the same primitive, or the very same object |
| `toEqual(value)` | The value has the same contents, compared property by property |
| `toContain(item)` | An array includes the item, or a string includes the text |
| `toBeTruthy()` / `toBeFalsy()` | The value counts as true or false in an `if` |
| `toBeUndefined()` / `toBeNull()` | The value is exactly `undefined` or `null` |
| `toHaveLength(n)` | An array or string has `n` elements |

*Common matchers. Each can be inverted with `.not`, as in `expect(list).not.toContain(course)`.*

The difference between `toBe` and `toEqual` matters for objects and arrays. Two separately created objects with the same properties are not *the same object*, so `toBe` fails where `toEqual` passes:

```typescript
expect({ id: 101 }).toBe({ id: 101 });     // fails: two different objects
expect({ id: 101 }).toEqual({ id: 101 });  // passes: same contents
```

*`toBe` compares identity; `toEqual` compares contents.*

Use `toBe` for strings, numbers and booleans, and `toEqual` for objects and arrays.

### Arrange, Act, Assert

Most tests follow the same three steps: **arrange** the inputs and the objects under test, **act** by calling the code, then **assert** on the result. Keeping the steps in that order, and keeping each test to one behavior, makes a failing test easy to read.

When several tests need the same arrangement, **`beforeEach`** runs a function before every test in its `describe`:

```typescript
describe('Enrollments', () => {
  let enrollments: Enrollments;

  beforeEach(() => {
    enrollments = new Enrollments();   // arrange: a fresh object for every test
  });

  it('starts empty', () => {
    expect(enrollments.count()).toBe(0);
  });

  it('counts each course once', () => {
    enrollments.enroll(course);   // act
    enrollments.enroll(course);
    expect(enrollments.count()).toBe(1);   // assert
  });
});
```

*`beforeEach` gives each test its own fresh setup, so no test depends on what another one did.*

Tests that share state pass or fail depending on the order they run in, which makes failures confusing to track down. **`afterEach`** is the matching hook for checks or cleanup after every test; we'll use it for HTTP tests.

---

## Key Takeaways

- A unit test runs one small piece of the app and checks its behavior; a passing suite is our evidence that a change broke nothing it covers.
- `ng test` builds every `.spec.ts` file and runs it with Vitest, in Node.js with a simulated DOM from jsdom. It watches for changes; `--watch=false` runs once, and `--include` runs one file.
- A failure reports the test's full name, the expected and received values, and the line of the check.
- `describe` groups tests, `it` is one test named as a sentence about behavior, and `expect` with a matcher makes an assertion. They're globals, not imports.
- `toBe` compares identity and suits primitives; `toEqual` compares contents and suits objects and arrays.
- Arrange, act, assert, one behavior per test, with `beforeEach` giving every test a fresh start.
