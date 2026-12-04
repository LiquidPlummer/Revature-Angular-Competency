# Reactive Forms

In a **reactive form**, the form is an object we build in the class. Each field is a control we create with its starting value and its validators, and the template only connects inputs to those controls. The form's structure is explicit: we can read it, test it and change it in TypeScript without rendering anything. Reactive forms are the form system most existing Angular code uses.

---

## `FormControl`, `FormGroup` and `FormBuilder`

A **`FormControl`** is one field: its value, its validators and its state. A **`FormGroup`** collects controls under names, and has state of its own, aggregated from its controls:

```typescript
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-edit-course',
  imports: [ReactiveFormsModule],
  templateUrl: './edit-course.html',
})
export class EditCourse {
  protected courseForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.minLength(3)]),
    instructor: new FormControl('', [Validators.required]),
    tuition: new FormControl(1000, [Validators.required, Validators.min(0)]),
  });
}
```

*A form built in the class. Each control gets a starting value and a list of validators.*

**`FormBuilder`**, a service we inject, builds the same thing with less repetition. Each field becomes an array of `[startingValue, validators]`:

```typescript
private fb = inject(FormBuilder);

protected courseForm = this.fb.nonNullable.group({
  title: ['', [Validators.required, Validators.minLength(3)]],
  instructor: ['', [Validators.required]],
  tuition: [1000, [Validators.required, Validators.min(0)]],
});
```

*The same form with `FormBuilder`, which is how most code writes it.*

Reactive forms are **typed**: TypeScript knows `courseForm.value.tuition` is a number. By default, though, each control's type also includes `null`, because resetting a control sets it to `null`. **`fb.nonNullable`** builds controls that reset to their starting values instead, so their types are exactly `string` and `number`.

The template connects to the existing object:

```html
<form [formGroup]="courseForm" (ngSubmit)="save()">
  <label>Title <input formControlName="title" /></label>
  <label>Instructor <input formControlName="instructor" /></label>
  <label>Tuition <input formControlName="tuition" type="number" /></label>
  <button type="submit">Save</button>
</form>
```

*`[formGroup]` points the `<form>` at the object, and `formControlName` matches each input to a control by its key.*

These directives come from **`ReactiveFormsModule`**. Notice what the template doesn't have: no `name` attributes, no validation attributes, no `ngModel`. The structure and the rules live in the class. The build doesn't check `formControlName` strings, but a typo fails as soon as the form renders, with `NG01055: Cannot find control with path: 'titel'`, followed by the names of the controls that do exist.

---

## Built-in Validators

The **`Validators`** class provides the same checks as the template-driven attributes, as functions:

| Validator | Checks | Error key |
|---|---|---|
| `Validators.required` | A value is present | `required` |
| `Validators.minLength(n)` / `maxLength(n)` | Text length | `minlength` / `maxlength` |
| `Validators.min(n)` / `max(n)` | Numeric range | `min` / `max` |
| `Validators.email` | Looks like an email address | `email` |
| `Validators.pattern(regex)` | Matches a regular expression | `pattern` |
| `Validators.requiredTrue` | Is `true`, for a checkbox such as accepting terms | `required` |

*The built-in validators and the key each one adds to `errors` when it fails.*

Note the error keys are lowercase (`minlength`), even though the function is `minLength`. The error object is the same one template-driven forms produce, and it's read the same way:

```html
@if (courseForm.controls.title.touched && courseForm.controls.title.errors?.['minlength']) {
  <p class="error">The title needs at least 3 characters.</p>
}
```

*`courseForm.controls.title` is the `FormControl` itself, with the same `touched` and `errors` as an `ngModel` field.*

---

## Writing a Custom Validator

When no built-in fits, a validator is just a function. It receives the control, and returns **`null`** when the value is fine, or an **errors object** describing what's wrong:

```typescript
import { AbstractControl, ValidationErrors } from '@angular/forms';

export function notAllCaps(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  const shouting = /[A-Z]/.test(value) && value === value.toUpperCase();
  return shouting ? { allCaps: true } : null;
}
```

*A validator that rejects titles written entirely in capitals, with the error key `allCaps`.*

It's used exactly like a built-in:

```typescript
title: ['', [Validators.required, Validators.minLength(3), notAllCaps]],
```

*Adding the custom validator to the title's list.*

Angular calls it whenever the value changes. Its errors object is merged into the control's `errors`, so the template checks `title.errors?.['allCaps']` like any other. The key is our choice, and the value can carry details for the message, the way `minlength` carries `requiredLength`.

A validator that needs a setting is a function that **returns** a validator, the way `Validators.minLength(3)` does:

```typescript
import { ValidatorFn } from '@angular/forms';

export function maxWords(limit: number): ValidatorFn {
  return (control) => {
    const words = control.value.trim().split(/\s+/).length;
    return words > limit ? { maxWords: { limit, actual: words } } : null;
  };
}
```

*A validator factory: `maxWords(6)` returns a validator that allows up to six words.*

Because a custom validator is a plain function, it can be unit tested by calling it with a `FormControl`, with no component at all.

---

## Working with the Form Object

Since the form is an object we hold, the class can read and change it directly:

```typescript
this.courseForm.value;                 // { title: '…', instructor: '…', tuition: 1000 }
this.courseForm.valid;                 // true or false
this.courseForm.dirty;                 // has anything been changed?
this.courseForm.controls.title.errors; // null, or { required: true }, …
this.courseForm.markAllAsTouched();    // reveal every error
this.courseForm.reset();               // starting values, pristine and untouched
this.courseForm.reset(values);         // these values, pristine and untouched
this.courseForm.patchValue({ tuition: 900 }); // change some fields
```

*Reading values and state, and changing them from code.*

That makes the submit handler straightforward:

```typescript
protected save(course: Course) {
  if (this.courseForm.invalid) {
    this.courseForm.markAllAsTouched();
    return;
  }
  const updated: Course = { ...course, ...this.courseForm.getRawValue() };
  this.courseService.update(updated).subscribe((saved) => this.courseForm.reset(saved));
}
```

*Revealing every error if the form is invalid; otherwise saving the edited fields over the loaded course, then making the saved course the new starting point.*

**`markAllAsTouched()`** marks every control as touched, so every touched-gated error appears at once, which is what a user who clicked **Save** without filling anything in needs to see.

**`reset()`** puts each control back to its starting value (with `nonNullable`), pristine and untouched. Given a value, it resets to that instead, which is how an edit form loads a record from the server: the loaded values become the new baseline, so `dirty` means "changed since loading".

**`getRawValue()`** returns every control's value. `value` leaves out disabled controls, which is usually not what we want to send.

A form group also exposes **`valueChanges`**, an observable that emits on every change, for things like saving a draft as the user types.

---

## Key Takeaways

- A reactive form is an object built in the class: `FormControl` for one field, `FormGroup` to collect them, and `FormBuilder` to write both concisely.
- `fb.nonNullable` keeps control types free of `null`, and makes `reset()` return to the starting values.
- `[formGroup]` and `formControlName` (from `ReactiveFormsModule`) connect the template to the object. Rules live in the class, not in attributes.
- `Validators` provides the built-in checks. Their error keys match the template-driven ones, such as `minlength`.
- A custom validator is a function from a control to `null` or an errors object; a validator with a setting is a function that returns one.
- The form object can be read and changed from code: `value`, `valid`, `getRawValue()`, `markAllAsTouched()`, `reset()` and `patchValue()`.
