# Testing Components

A function's test calls it and checks what it returns. A component is harder to test that way: what it produces is rendered DOM, and the behavior we care about is what a user sees and what happens when they click. So a component test renders the component, reads its DOM, and acts on it the way a user would.

---

## `TestBed` and `ComponentFixture`

A component can't render on its own. It needs Angular around it: something to compile its template, supply its dependencies, and run change detection. **`TestBed`** provides that: a small Angular environment, rebuilt fresh for every test, configured much as `app.config.ts` configures the real app.

Here's a component from a course catalog. It loads courses from a `CourseService`, shows one row per course, and has an **Enroll** button on each row:

```typescript
@Component({
  selector: 'app-course-list',
  templateUrl: './course-list.html',
})
export class CourseList implements OnInit {
  private courseService = inject(CourseService);
  protected enrollments = inject(Enrollments);

  protected courses = signal<Course[]>([]);
  protected seatLabel = seatLabel;

  ngOnInit() {
    this.courseService.getAll().subscribe((courses) => this.courses.set(courses));
  }

  protected enroll(course: Course) {
    this.courseService.takeSeat(course).subscribe((updated) => {
      this.courses.update((courses) => courses.map((c) => (c.id === updated.id ? updated : c)));
      this.enrollments.enroll(updated);
    });
  }
}
```

*`course-list.ts`: the component we'll test.*

```html
<p class="summary">Enrolled in {{ enrollments.count() }} of {{ courses().length }} courses</p>

<table>
  <tbody>
    @for (course of courses(); track course.id) {
      <tr>
        <td>{{ course.title }}</td>
        <td class="seats">{{ seatLabel(course.seatsLeft) }}</td>
        <td>
          <button type="button" [disabled]="enrollments.isEnrolled(course.id)" (click)="enroll(course)">
            Enroll
          </button>
        </td>
      </tr>
    }
  </tbody>
</table>
```

*`course-list.html`: a summary line, then a row per course with its seat label and an Enroll button.*

`ng generate component` writes a spec that renders it:

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseList } from './course-list';

describe('CourseList', () => {
  let component: CourseList;
  let fixture: ComponentFixture<CourseList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseList],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```

*The generated component spec: configure `TestBed`, create the component, wait for it to render, and check it exists.*

**`TestBed.configureTestingModule()`** sets up the test's environment: `imports` lists the component under test, exactly as a parent component's `imports` would, and `providers` supplies dependencies, as in `app.config.ts`. `compileComponents()` finishes preparing the components; generated specs include it, and it does no harm. **`TestBed.createComponent()`** then creates the component on a host element in the simulated document and returns a **`ComponentFixture`**, a handle on that one rendered component:

| Member | Gives us |
|---|---|
| `fixture.nativeElement` | The component's host element, to query its rendered DOM |
| `fixture.componentInstance` | The component's class instance |
| `fixture.componentRef.setInput(name, value)` | A way to set an input, as a parent's binding would |
| `fixture.whenStable()` | A promise that resolves once Angular has finished updating the view |

*The `ComponentFixture` members component tests use most.*

`should create` is a useful first check that the component can be built with what `TestBed` provides, but it says nothing about behavior. The tests worth writing check what the component shows and does.

---

## Rendering and Querying the DOM

The rendered output is real DOM, so the usual browser methods read it. `fixture.nativeElement` is the host element; **`querySelector`** finds the first match for a CSS selector, and **`querySelectorAll`** finds them all:

```typescript
it('shows a row for each course', () => {
  const el: HTMLElement = fixture.nativeElement;

  expect(el.querySelectorAll('tbody tr').length).toBe(2);
  expect(el.querySelector('.seats')?.textContent).toContain('3 seats left');
});
```

*Counting the rendered rows and reading the first row's seat label.*

`textContent` includes the whitespace around the text in the template, so `toContain` is usually a better match than `toBe` for rendered text.

Why test through the DOM, rather than reading `component.courses()`? The DOM is what the user sees: a signal can hold the right array while the template shows the wrong thing, and only the DOM check catches that. The members the template uses are `protected` anyway, so TypeScript doesn't let a spec read them. A test that checks rendered output keeps passing when we refactor the class's internals, and fails only when what the user sees changes.

For a component with an input, `fixture.componentRef.setInput()` sets it before the component renders:

```typescript
fixture = TestBed.createComponent(CourseCard);
fixture.componentRef.setInput('course', course);
await fixture.whenStable();
```

*Giving a required input a value, as a parent's `[course]` binding would. Without it, rendering throws `NG0950`.*

---

## Waiting for the View in a Zoneless App

Angular applications are **zoneless**: nothing patches the browser to detect changes automatically. Instead, change detection is *scheduled* when something the template reads changes, such as a signal being set or an event handled by the template, and it runs shortly after, not in the middle of our code. Tests run under the same rules, which has two consequences we see right away.

First, creating a component doesn't finish rendering it. Immediately after `TestBed.createComponent()`, the template's plain elements exist, but none of its bindings or control flow have run: the summary paragraph is there with no text in it, and there are no rows. `ngOnInit` hasn't been called yet either. All of that happens when change detection runs.

Second, a change doesn't reach the DOM until change detection runs again. Clicking a button runs its handler at once, but the template still shows the old values until the scheduled update happens.

**`await fixture.whenStable()`** handles both. It waits until Angular has no work pending, including rendering, so after it the DOM reflects the component's current state. The rule for zoneless tests follows from that: **after creating a component, and after anything that changes it, `await fixture.whenStable()` before reading the DOM.** Forgetting it is the most common reason a component test sees stale values.

Many existing specs call `fixture.detectChanges()` instead, which runs change detection immediately. It updates the view too, but `whenStable()` is what the generated specs use, and it also waits for any pending work to finish.

---

## Triggering Events

To act as a user would, a test finds the element and triggers the event on it. A button's **`click()`** method fires a real `click` event, which runs the template's `(click)` binding:

```typescript
it('enrolls in a course when Enroll is clicked', async () => {
  const el: HTMLElement = fixture.nativeElement;
  const button = el.querySelector('button') as HTMLButtonElement;

  button.click();
  await fixture.whenStable();

  expect(el.querySelector('.summary')?.textContent).toContain('Enrolled in 1 of 2');
  expect(button.disabled).toBe(true);
});
```

*Clicking the first Enroll button, waiting for the view to update, then checking the summary and the button.*

Reading the summary between `click()` and `whenStable()` would still show "Enrolled in 0 of 2": the handler has run and the signals are updated, but the template hasn't re-rendered yet. The test is marked `async` because it awaits.

Other events work the same way. For a text box, set its `value`, then dispatch the `input` event that a binding like `[(ngModel)]` listens for:

```typescript
const input = el.querySelector('input') as HTMLInputElement;
input.value = 'Angular';
input.dispatchEvent(new Event('input'));
await fixture.whenStable();
```

*Typing into an input from a test: change the value, then fire the event the binding listens for.*

One question remains for `CourseList`. Its `ngOnInit` calls `CourseService.getAll()`, which sends an HTTP request. In the tests above, where did the two courses come from? Left alone, `TestBed` provides the real `CourseService`, and the test sends a real request to the Course API: it passes only while the server is running, and only with whatever data the server holds. Testing Services and HTTP covers how a test replaces that service with a stand-in it controls.

---

## Key Takeaways

- `TestBed` is a small Angular environment for each test. `configureTestingModule()` takes `imports` for the component and `providers` for dependencies.
- `TestBed.createComponent()` returns a `ComponentFixture`, with `nativeElement` for the DOM, `componentInstance` for the class, and `componentRef.setInput()` for inputs.
- Test through the rendered DOM with `querySelector` and `querySelectorAll`: it's what the user sees, and it survives refactoring.
- In a zoneless app, creating a component doesn't render it and a change doesn't update the DOM until change detection runs. `await fixture.whenStable()` after creating the component and after every change.
- Trigger events on real elements: `click()` for buttons, and setting `value` plus dispatching `input` for text boxes.
