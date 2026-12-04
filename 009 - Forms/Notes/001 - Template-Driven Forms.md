# Template-Driven Forms

We already know how to get a value out of an input with `[(ngModel)]`. For a search box, that's the whole job. A real form needs more, and all of it is work we'd otherwise write by hand:

- **Validity.** Is this field's value acceptable? Can the form as a whole be submitted?
- **Error messages.** What's wrong with which field, and when should we say so?
- **Interaction state.** Has the user visited this field yet? Changed it?
- **Submitting.** Blocking an invalid submission, collecting the values, and starting over afterward.

A **form system** provides all of that. Angular has three: template-driven forms, reactive forms and signal forms. They track the same things and differ in where the form is defined. The Signal Forms topic compares them. We start with **template-driven forms**, where the form is defined entirely in the template, because they build directly on the `[(ngModel)]` we already use.

---

## A Form Made of `ngModel` Fields

Template-driven forms come from `FormsModule`, the same import that provides `ngModel`:

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-course',
  imports: [FormsModule],
  templateUrl: './add-course.html',
})
export class AddCourse {
  protected title = signal('');
  protected instructor = signal('');
  protected tuition = signal(1000);
}
```

*The class holds only the values, in signals. Nothing in it describes a form.*

```html
<form #courseForm="ngForm" (ngSubmit)="save(courseForm)">
  <label>Title <input name="title" [(ngModel)]="title" required minlength="3" /></label>
  <label>Instructor <input name="instructor" [(ngModel)]="instructor" required /></label>
  <label>Tuition <input name="tuition" type="number" [(ngModel)]="tuition" required min="0" /></label>
  <button type="submit">Add course</button>
</form>
```

*A template-driven form. Angular builds the form's structure from this markup.*

Inside a `<form>`, `FormsModule` does more than sync values. It attaches an **`NgForm`** directive to the `<form>` element, and each `ngModel` registers itself with that form as a **control**, under the key given by its **`name`** attribute. The result is a form object with three controls, `title`, `instructor` and `tuition`, that we never wrote in TypeScript.

That's why **`name` is mandatory** for an `ngModel` inside a `<form>`. Without it, the control has no key, and Angular throws `NG01352: If ngModel is used within a form tag, either the name attribute must be set or the form control must be defined as 'standalone'`.

`type="number"` matters too: with it, `ngModel` hands the signal a number rather than the string the input holds.

---

## Validation Attributes

Validation rules are written as attributes on the inputs:

| Attribute | Checks |
|---|---|
| `required` | A value is present |
| `minlength="3"` / `maxlength="80"` | Text length |
| `min="0"` / `max="5000"` | Numeric range, on `type="number"` inputs |
| `email` | Looks like an email address |
| `pattern="[A-Z]{3}-[0-9]+"` | Matches a regular expression |

*Validation attributes `FormsModule` recognizes.*

These look like the browser's own HTML validation, but `FormsModule` takes them over. It adds `novalidate` to the `<form>`, which turns off the browser's validation bubbles, and turns each attribute into an Angular **validator**: a check that runs whenever the value changes and records an **error** if the value fails. The rules are now ours to display, in our own words and at the moment we choose.

---

## Form State: Valid, Dirty and Touched

Each control tracks the same state, and it's the vocabulary for all three form systems:

| State | Opposite | Meaning |
|---|---|---|
| `valid` | `invalid` | The value passes every validator. |
| `dirty` | `pristine` | The user has changed the value. |
| `touched` | `untouched` | The user has focused the field and then left it. |

*The state every control tracks.*

`touched` and `dirty` answer different questions. Touched is about **attention**: the user visited the field. Dirty is about **change**: they typed something. Clicking into a field and tabbing straight out makes it touched but still pristine.

The form aggregates its controls: it's invalid if any control is invalid, dirty if any is dirty, and touched if any is touched.

To read this state in the template, we need a reference to the directive, not the element. A **template reference variable** assigned the directive's export name does that:

```html
<form #courseForm="ngForm" (ngSubmit)="save(courseForm)">
  <input name="title" [(ngModel)]="title" required minlength="3" #titleField="ngModel" />
```

*`#courseForm="ngForm"` refers to the form's `NgForm` directive, and `#titleField="ngModel"` to the field's `NgModel` directive.*

A bare `#titleField` would refer to the `<input>` element, which knows nothing about Angular's validators. With `="ngModel"`, `titleField.valid`, `titleField.touched`, `titleField.dirty` and `titleField.errors` are all available, and `courseForm.valid` gives the whole form's validity.

**`errors`** is `null` for a valid control. Otherwise it's an object with a key for each failed validator: `{ required: true }` for an empty title, or `{ minlength: { requiredLength: 3, actualLength: 2 } }` for a two-letter one.

---

## Showing Errors Only After a Field Is Touched

An empty required field is invalid the moment the form renders. A template that shows an error whenever a field is invalid greets the user with a form covered in red before they've typed anything, telling them they've done something wrong when they've done nothing at all.

Gating each message on `touched` fixes that. The error appears once the user has visited the field and left it incomplete, when the feedback is about something they actually did:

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

*Showing a specific message for each failed rule, but only after the user has left the field.*

The `?.` matters: `errors` is `null` when the field is valid, and `['required']` reads a key from the errors object.

Gating on `dirty` instead shows errors as the user types, rather than when they leave. That suits a rule the user is actively working toward, like a minimum length. It never catches a field the user skipped, though: clicking into a required field and tabbing away leaves it empty and pristine, which only `touched` reports.

---

## Submitting a Form

**`(ngSubmit)`** on the `<form>` runs when the form is submitted, by clicking a `type="submit"` button or pressing Enter in a field. Using it rather than the plain `(submit)` event lets `NgForm` handle the event, including stopping the browser from reloading the page.

The simplest guard against submitting bad data is to disable the button while the form is invalid:

```html
<button type="submit" [disabled]="courseForm.invalid">Add course</button>
```

*The button can only be clicked when every field passes its validators.*

The handler receives the `NgForm` if the template passes it, as in `save(courseForm)`. The values are already in the component's signals, because `[(ngModel)]` kept them in sync:

```typescript
protected save(form: NgForm) {
  const course: NewCourse = {
    title: this.title(),
    instructor: this.instructor(),
    startDate: '2027-09-06',
    tuition: this.tuition(),
    seatsLeft: 20,
  };
  this.courseService.create(course).subscribe(() => {
    form.resetForm({ title: '', instructor: '', tuition: 1000 });
  });
}
```

*Creating the course, then clearing the form once the server has accepted it.*

**`resetForm()`** sets every control back to untouched and pristine, and sets its values. The argument matters: called with no argument, `resetForm()` sets every value to `null`, which `[(ngModel)]` then writes into our signals. Passing the starting values, keyed by each field's `name`, puts the form back the way it began.

A disabled button has one weakness: a user staring at a greyed-out button doesn't know which field is the problem, if they never touched it. The alternative is to leave the button enabled and use **`courseForm.submitted`**, which becomes `true` once a submit is attempted, to reveal every error at that point:

```html
@if (titleField.invalid && (titleField.touched || courseForm.submitted)) {
  <p class="error">A title is required.</p>
}
```

*Showing an error after the field is touched, or after any attempt to submit.*

The handler then checks `form.invalid` and returns early instead of saving.

---

## Where Template-Driven Forms Fit

Template-driven forms suit small, fixed forms: a login, a contact form, an "Add course" panel. The form's structure is implied by the markup, which keeps simple forms short. That's also the limit. There's no form object in the class to inspect or test, a rule that depends on two fields has nowhere natural to live, and a form that adds or removes fields at runtime gets awkward. The other two form systems define the form in the class to solve that.

---

## Key Takeaways

- A form system adds validity, error messages, interaction state and submission handling to plain `[(ngModel)]` bindings.
- Template-driven forms come from `FormsModule`. Inside a `<form>`, each `ngModel` becomes a control named by its mandatory `name` attribute.
- Validation attributes (`required`, `minlength`, `min`, `email`, `pattern`) become Angular validators, and the browser's own validation is turned off.
- Every control tracks valid, dirty and touched. Touched means visited; dirty means changed. `#field="ngModel"` and `#form="ngForm"` expose the state in the template.
- Show errors only after a field is touched (or after a submit attempt), so a fresh form isn't covered in errors.
- Submit with `(ngSubmit)`, disable the button with `[disabled]="form.invalid"`, and reset with `resetForm(startingValues)`, since `resetForm()` alone sets every value to `null`.
