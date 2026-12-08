# Forms

This project is a course catalog with three forms, each built with a different one of Angular's form systems. **Add a course** is a template-driven form that creates a course through the Course API. **Edit** on any course opens a reactive form, with a custom validator and an **Undo changes** button. **Suggest a course** is a signal form that never leaves the browser. Through them we'll explore form state (valid, dirty, touched), showing errors at the right moment, validators built in and custom, submitting and resetting, and how to choose between the three systems.

---

## Running the Project

| Tool | Version |
|---|---|
| Angular CLI | 22.3 |
| Angular | 22.3 |
| Node.js | 22.22.3 or later 22.x, 24.15 or later 24.x, or 26+ |
| npm | Installed with Node.js |
| TypeScript | 6.0 (installed with the project) |
| JDK | 21 or later, for the Course API |

*Versions this project was built and tested with. Supported Node.js versions for each Angular release are listed at `angular.dev/reference/versions`.*

The adding and editing pages need the **Course API**. In one terminal, from the `Course API` folder at the root of the course materials:

```bash
./mvnw spring-boot:run
```

*Starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

It's ready when the log shows `Tomcat started on port 8080`. Restarting it resets the catalog, which undoes anything we add or edit here.

In a second terminal, from this folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open `http://localhost:4200`, and open the browser's dev tools (**F12**) on the **Console** tab. We see "Course Catalog", a nav bar, and the five courses, each with an **Edit** link.

```
/courses             CourseList      features/courses/course-list/     the catalog
/courses/new         AddCourse       features/courses/add-course/      template-driven
/courses/:id/edit    EditCourse      features/courses/edit-course/     reactive
/suggest             SuggestCourse   features/suggest-course/          signal forms
```

*The pages, and the form system each one uses. `CourseService` in `features/courses/` makes the requests.*

---

## Overview

Plain `[(ngModel)]` bindings move values, but a real form also needs validation, error messages, and a submit that refuses bad data. Angular has three **form systems** for this, and they share one vocabulary: every field, and the form as a whole, tracks whether it's **valid**, **dirty** (changed) and **touched** (visited). Errors should appear only once a field is touched or a submit was attempted, so a fresh form isn't covered in red. **Template-driven forms** come from the markup: `ngModel` with a mandatory `name`, validation attributes like `required` and `minlength`, and `(ngSubmit)`. **Reactive forms** are an object built in the class with `FormBuilder`, `FormGroup` and `FormControl`, with rules from `Validators` and custom validators written as plain functions. **Signal forms**, stable as of Angular 22, wrap a model signal with `form()` and a schema, so field state is signals and the data stays in our own object. In an existing app we follow its choice; in new code, signal forms suit signal-based components, and template-driven forms suit small, simple ones.

---

## What a Form System Adds

We already know `[(ngModel)]`, which keeps one input and one signal in sync. A form needs more: is each value acceptable, and is the whole form? Which messages should show, and when? Has the user visited a field, or changed it? What happens on submit, and how does the form start over?

A **form system** answers all of those. Angular has three, and this project uses each once. They track the same state, with the same names:

| State | Opposite | Meaning |
|---|---|---|
| `valid` | `invalid` | The value passes every validator. |
| `dirty` | `pristine` | The user has changed the value. |
| `touched` | `untouched` | The user has focused the field and then left it. |

*The vocabulary all three form systems share.*

---

## Template-Driven: Add a Course

Click **Add a course**. Under the fields, a line reads "The form is invalid, pristine and untouched.", and the **Add course** button is disabled.

### The form is the markup

In a **template-driven form**, the template defines everything. `src/app/features/courses/add-course/add-course.ts` holds only the values, in signals, and imports `FormsModule`:

```typescript
protected title = signal('');
protected instructor = signal('');
protected startDate = signal('');
protected tuition = signal(1000);
protected seatsLeft = signal(20);
```

*The component's data. Nothing here describes a form.*

The form itself is in `add-course.html`:

```html
<form #courseForm="ngForm" (ngSubmit)="save(courseForm)">
  <label>
    Title
    <input name="title" [(ngModel)]="title" required minlength="3" #titleField="ngModel" />
  </label>
```

*The start of the form: the `<form>` element and its first field.*

Inside a `<form>`, `FormsModule` attaches an **`NgForm`** directive to the form, and each `ngModel` registers with it as a **control**, keyed by its **`name`**. That's why `name` is required inside a form: without it, Angular throws `NG01352`. The result is a form object with five controls that we never wrote in TypeScript.

The rules are attributes: `required`, `minlength="3"`, and `min="0"` on the number fields. `FormsModule` turns each into a **validator**, a check that runs on every change, and adds `novalidate` to the form so the browser's own validation bubbles stay out of the way.

### Reading the state

To read a control's state, the template needs the directive, not the input element. **`#titleField="ngModel"`** gives exactly that, and **`#courseForm="ngForm"`** does the same for the whole form. The state line under the fields reads them:

```html
<p class="state">
  The form is {{ courseForm.valid ? 'valid' : 'invalid' }},
  {{ courseForm.dirty ? 'dirty' : 'pristine' }} and
  {{ courseForm.touched ? 'touched' : 'untouched' }}.
</p>
```

*The form's aggregate state: invalid if any field is, dirty if any is, touched if any is.*

**Try it:**

1. Click into **Title** and press **Tab** without typing. The line changes to "touched", but still "pristine": we visited the field without changing it.
2. Type a letter. Now it's "dirty" too.

### Errors at the right moment

An empty required field is invalid from the start. If its error showed whenever it was invalid, the page would open covered in red before we'd done anything. Each message is gated on **`touched`** instead:

```html
@if (titleField.touched && titleField.invalid) {
  @if (titleField.errors?.['required']) {
    <p class="error">A title is required.</p>
  }
  @if (titleField.errors?.['minlength']) {
    <p class="error">The title needs at least 3 characters.</p>
  }
}
```

*A message per failed rule, shown only once the user has left the field.*

**`errors`** is `null` for a valid control, or an object with a key for each failed validator, such as `{ minlength: { requiredLength: 3, actualLength: 2 } }`.

**Try it:** reload the page, so the form starts fresh. Click into **Title** and tab out: "A title is required." appears. Type `An`: the message switches to "The title needs at least 3 characters." Type a longer title and it goes away.

### Submitting

The button is disabled until every field is valid:

```html
<button type="submit" [disabled]="courseForm.invalid">Add course</button>
```

*No way to submit an invalid form.*

**`(ngSubmit)`** on the `<form>` runs `save()` when the form is submitted, by the button or by pressing Enter, and stops the browser from reloading the page. The values are already in the signals, so `save()` builds a course from them and posts it:

```typescript
this.courseService.create(course).subscribe({
  next: (created) => {
    console.log('Created course', created.id, form.value);
    this.added.set(created.title);
    this.failed.set(false);
    form.resetForm({ title: '', instructor: '', startDate: '', tuition: 1000, seatsLeft: 20 });
  },
  error: () => this.failed.set(true),
});
```

*Creating the course, then putting the form back to its starting state.*

**`resetForm()`** makes every control pristine and untouched again, and sets the values given, keyed by each field's `name`. The argument matters: with none, every value becomes `null`, and `[(ngModel)]` would write `null` into our signals.

**Try it:**

1. Fill in a title, an instructor and a start date. The line reads "valid, dirty and touched", and the button enables.
2. Change **Tuition** to `-1` and tab out. "Tuition must be zero or more." appears, and the button disables again. Put it back to a positive number.
3. Click **Add course**. The page says "Added" with the title, the Console logs the new id and the form's value object (keyed by `name`), and the form returns to "invalid, pristine and untouched", with no error messages, because nothing is touched any more. **See all courses** shows the new course at the bottom.

---

## Reactive: Edit a Course

On the course list, click **Edit** next to Angular Foundations. The fields are filled in from the server, the line says "No changes since loading.", and **Undo changes** is disabled.

### The form is an object

In a **reactive form**, the form is built in the class. `src/app/features/courses/edit-course/edit-course.ts` imports `ReactiveFormsModule` and builds it with **`FormBuilder`**:

```typescript
private fb = inject(FormBuilder);

protected courseForm = this.fb.nonNullable.group({
  title: ['', [Validators.required, Validators.minLength(3), notAllCaps]],
  instructor: ['', [Validators.required]],
  tuition: [0, [Validators.required, Validators.min(0)]],
  seatsLeft: [0, [Validators.required, Validators.min(0)]],
});
```

*A `FormGroup` of four `FormControl`s, each with a starting value and its validators.*

Each entry is `[startingValue, validators]`. `group()` returns a **`FormGroup`**, which collects named **`FormControl`**s; we could write `new FormGroup({ title: new FormControl(...) })` by hand, and `FormBuilder` just shortens it. **`nonNullable`** keeps `null` out of the controls' types, and makes `reset()` return to the starting values rather than `null`.

The rules are functions from **`Validators`**: `required`, `minLength(3)`, `min(0)`. Their error keys match the template-driven ones, so a short title still reports `minlength`.

The template only connects inputs to the existing controls:

```html
<form [formGroup]="courseForm" (ngSubmit)="save()">
  <label>Title <input formControlName="title" /></label>
```

*`[formGroup]` points the form at the object; `formControlName` matches each input to a control by key.*

There are no `name` attributes and no validation attributes. The template reads each control through `courseForm.controls`:

```html
@if (courseForm.controls.title.touched && courseForm.controls.title.errors; as errors) {
  @if (errors['minlength']) {
    <p class="error">The title needs at least {{ errors['minlength'].requiredLength }} characters.</p>
  }
```

*The same touched-gated pattern, reading the control's `errors`. The `minlength` error carries the required length.*

### A custom validator

The last validator in the title's list, `notAllCaps`, is ours. It's in `src/app/features/courses/not-all-caps.ts`:

```typescript
export function notAllCaps(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  const shouting = /[A-Z]/.test(value) && value === value.toUpperCase();
  return shouting ? { allCaps: true } : null;
}
```

*A validator is a function from a control to `null` (fine) or an errors object (not fine).*

Angular calls it on every change, like the built-ins, and merges what it returns into the control's `errors`. The template checks `errors['allCaps']` the same way it checks `errors['required']`. Because it's a plain function, it can be tested by calling it with a `FormControl`, without rendering anything.

**Try it:** replace the title with `ANGULAR`. The state line changes to "Unsaved changes.", but no error shows yet, because the field hasn't been left. Tab out: "Please don't write the title in capitals."

### Working with the form object

Because the form is an object we hold, the class can read and change it. The page uses that three times.

**Loading.** In `ngOnInit`, once the course arrives:

```typescript
this.courseService.getById(Number(this.id())).subscribe({
  next: (course) => {
    this.course.set(course);
    this.courseForm.reset(course);
  },
  error: () => this.message.set('Could not load this course.'),
});
```

*Filling the form from the server, and making those values the baseline.*

**`reset(course)`** sets each control from the matching property, ignoring the ones the form doesn't have (`id`, `startDate`), and marks everything pristine and untouched. So `dirty` now means "changed since loading", which is what the state line and the disabled **Undo changes** button rely on.

**Undoing.** `undo()` calls `this.courseForm.reset(course)` again with the course as it was loaded.

**Saving:**

```typescript
if (this.courseForm.invalid) {
  this.courseForm.markAllAsTouched();
  this.message.set('Fix the fields marked in red, then save again.');
  return;
}

const updated: Course = { ...course, ...this.courseForm.getRawValue() };
this.courseService.update(updated).subscribe((saved) => {
  this.course.set(saved);
  this.courseForm.reset(saved);
  this.message.set('Saved.');
});
```

*Revealing every error if the form is invalid; otherwise saving the edited fields over the loaded course.*

This form leaves **Save** enabled, so it needs another way to explain a refusal. **`markAllAsTouched()`** marks every control touched, so every touched-gated error appears at once. **`getRawValue()`** returns every control's value (`value` would leave out any disabled ones), and spreading it over the loaded course keeps `id` and `startDate`, which the form doesn't edit.

**Try it:**

1. With the title still `ANGULAR`, click **Save**. The red message stays, and "Fix the fields marked in red, then save again." appears. No request goes out.
2. Click **Undo changes**. The title returns to Angular Foundations, the error disappears, and the line says "No changes since loading." again.
3. Change **Tuition** to `1300` and click **Save**. "Saved." appears, the Network tab shows the `PUT`, and the line goes back to "No changes since loading.", because the saved course is the new baseline.

---

## Signal Forms: Suggest a Course

Click **Suggest a course**. Below the form, "The model right now:" shows an object with three empty strings.

### A model, and a form over it

**Signal forms** are the newest of the three systems, stable as of Angular 22. The form is defined in the class, like a reactive form, but the data lives in a plain signal we own. In `src/app/features/suggest-course/suggest-course.ts`:

```typescript
protected model = signal<Suggestion>({ title: '', email: '', reason: '' });

protected suggestionForm = form(
  this.model,
  (path) => {
    required(path.title, { message: 'Tell us which course you would like.' });
    minLength(path.title, 3, { message: 'Use at least 3 characters.' });
    validate(path.title, ({ value }) => {
      const title = value();
      return /[A-Z]/.test(title) && title === title.toUpperCase()
        ? { kind: 'allCaps', message: "Please don't write the title in capitals." }
        : undefined;
    });
    required(path.email, { message: 'We need an email address to reply to.' });
    email(path.email, { message: "That doesn't look like an email address." });
    maxLength(path.reason, 200, { message: 'Keep the reason under 200 characters.' });
  },
  // … submission options, below
);
```

*A model signal, wrapped by `form()` with a schema of rules. Everything comes from `@angular/forms/signals`.*

**`form()`** takes the **model** and a **schema**: a function that receives a `path` mirroring the model's fields and applies validators to them. Each rule carries its own `message`. **`validate()`** adds a custom rule; it receives the field's `value` as a signal and returns `undefined` or an error with a `kind` and a `message`. It's the same all-capitals rule as the edit page's, written the signal forms way.

`form()` returns a **field tree**, with a property per field. The template binds each input with **`[formField]`**, and the `<form>` with **`[formRoot]`**:

```html
<form [formRoot]="suggestionForm">
  <label>Course title <input [formField]="suggestionForm.title" /></label>
```

*Binding the form and its first field. No `name`, no `ngModel`, no validation attributes.*

**Try it:** type in **Course title** and watch the model below the form. Every keystroke appears in `model()` straight away. The form doesn't keep its own copy of the data; the model is the data.

### State as signals

Each field's state is read by calling the field, then the signal we want: `suggestionForm.title().touched()`, `valid()`, `dirty()`, `errors()`. Errors arrive with their messages, so one `@for` shows them all:

```html
@if (suggestionForm.title().touched()) {
  @for (error of suggestionForm.title().errors(); track error.kind) {
    <p class="error">{{ error.message }}</p>
  }
}
```

*Every failed rule's message for the title, once it's been touched.*

Since the state and the model are signals, they combine with `computed()` like any others:

```typescript
protected charactersLeft = computed(() => 200 - this.model().reason.length);
```

*A live count under the reason field, derived from the model.*

### Submitting

The third argument to `form()` holds the submission options:

```typescript
{
  submission: {
    action: async () => {
      console.log('Suggestion sent', this.model());
      this.sent.set(true);
    },
    onInvalid: () => console.log('Suggestion not sent: the form is invalid'),
  },
}
```

*What happens on submit: `action` for a valid form, `onInvalid` otherwise.*

`[formRoot]` handles the form's submit event and runs these. `action` runs only when the form is valid. Submitting an invalid form marks every field touched instead, so every message appears, and then calls `onInvalid`.

**Suggest another** starts over in two steps: `this.model.set(...)` clears the data, and `this.suggestionForm().reset()` clears the touched and dirty state. `reset()` doesn't touch the values; those belong to the model.

**Try it:**

1. Reload the page and click **Send suggestion** with everything empty. The title and email messages appear together, and the Console logs "Suggestion not sent". (The title shows only "Tell us which course you would like.": `minLength` doesn't report an empty field, leaving that to `required`.)
2. Enter a title, then `bad` as the email, and tab out. "That doesn't look like an email address." Fix the email.
3. Type a reason and watch "characters left" count down.
4. Click **Send suggestion**. The thank-you message names the title and email, and the Console logs the model. Click **Suggest another**: the fields are empty again, with no errors showing.

---

## Choosing a Form System

Three forms, three systems, the same vocabulary throughout:

| | Template-driven | Reactive | Signal forms |
|---|---|---|---|
| Form defined in | The template | The class | The class |
| Data lives in | Our signals, via `ngModel` | The form's controls | Our model signal |
| Rules written as | HTML attributes | `Validators` functions | A schema |
| State exposed as | Directive properties | Control properties | Signals |
| Import | `FormsModule` | `ReactiveFormsModule` | `@angular/forms/signals` |

*How the three pages in this project differ.*

The add page is a small, fixed form, which is where template-driven forms are at their best: short, with no form code in the class. The edit page needed to load values into the form, reset it on demand and check its rules in the class, which is what a reactive form's object is for, and it's the system most existing Angular code uses. The suggestion page shows signal forms doing the same jobs as a reactive form with less ceremony, its data in a model we own and its state in signals.

In an existing app, follow the form system it already uses. In new signal-based code, signal forms are the natural fit, with template-driven forms still fine for a quick, small form. The concepts carry over either way.

---

## Key Takeaways

- Every form system tracks valid, dirty and touched for each field and for the form. Touched means visited; dirty means changed.
- Show errors only once a field is touched, and reveal all of them when a submit is refused: with a disabled button, `markAllAsTouched()`, or signal forms' submission.
- Template-driven forms come from the markup: `ngModel` with a `name`, validation attributes, `#field="ngModel"`, `(ngSubmit)`, and `resetForm(startingValues)`.
- Reactive forms are an object in the class: `FormBuilder`, `FormGroup`, `FormControl`, `Validators`, and custom validators as plain functions. `reset(values)` sets a new baseline.
- Signal forms wrap a model signal with `form()` and a schema. `[formField]` binds inputs, field state is signals, and `action` runs only for a valid form.
