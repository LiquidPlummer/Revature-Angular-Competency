# Forms

Angular ships three form systems. That sounds like an embarrassment of choice, and the first useful thing to understand is why more than one exists and what each is for.

---

## What a Form System Gives Us

We already know how to get a value out of an input:

```html
<input [(ngModel)]="email">
```

*Two-way binding on a single input — this syncs the value and does nothing else.*

For a search box, that's the whole job. For an actual form, we need considerably more, and every item on this list is work we'd otherwise write by hand:

- **Validity.** Is this field's value acceptable? Is the form as a whole submittable?
- **Error messages.** What's wrong, specifically, and where do we display it?
- **Interaction state.** Has the user visited this field yet? Have they changed it? We need this to avoid showing "required" on a field nobody has touched.
- **Submit gating.** Disable submit while the form is invalid; prevent double submission.
- **Grouping.** Treat a set of fields as one unit with its own combined validity.
- **Cross-field rules.** "Confirm password must match password" belongs to neither field alone.
- **Programmatic control.** Reset the form, patch in values from a server, disable a field conditionally.

A form system provides all of it. What differs between Angular's three is *where the form is defined* and *what shape the state takes*.

---

## The Three Systems

| | Template-driven | Reactive | Signal forms |
|---|---|---|---|
| Form defined in | The template | The class | The class |
| Built on | `ngModel` directives | `FormControl` objects | Signals |
| State exposed as | Directive properties | Observables and properties | Signals |
| Requires | `FormsModule` | `ReactiveFormsModule` | `@angular/forms/signals` |
| Status | Stable, mature | Stable, mature | Experimental (Angular 21+) |

They arrived in that order, and each was a response to the previous one's limits.

**Template-driven** came first, and it optimizes for simplicity. The form lives in the template, Angular infers the structure from the markup, and there's little to set up. It gets awkward for complex forms — the structure is implicit, dynamic fields are hard, and the logic can't be unit tested without rendering.

**Reactive forms** moved the definition into the class. The form is an explicit object graph we build and hold a reference to, which makes it testable, inspectable, and straightforwardly dynamic. The cost is verbosity, and its state is exposed through RxJS observables — powerful, and one more thing to learn.

**Signal forms** are the newest, built on the signal primitives from earlier. They aim to keep reactive forms' explicitness while replacing observables with signals and reducing the boilerplate. As of Angular 21 they're **experimental**: usable and documented, with an API that may change before stabilizing.

We'll cover all three. Being able to read the older two is not optional — they're in every existing Angular codebase.

---

## Signal Forms

> **Experimental.** Signal forms shipped in Angular 21 under `@angular/forms/signals`. The concepts below are stable enough to learn from, but check the current documentation before using specifics in production — details may shift between releases.

A signal form starts with a **signal holding the data model**, and wraps it with `form()`:

```typescript
import { Component, signal } from '@angular/core';
import { form, Control, required, minLength, email } from '@angular/forms/signals';

@Component({
  selector: 'app-signup',
  imports: [Control],
  templateUrl: './signup.html'
})
export class Signup {
  private model = signal({ name: '', email: '', password: '' });

  protected signupForm = form(this.model, (path) => {
    required(path.name, { message: 'Name is required' });
    required(path.email, { message: 'Email is required' });
    email(path.email, { message: 'Enter a valid email address' });
    required(path.password, { message: 'Password is required' });
    minLength(path.password, 8, { message: 'At least 8 characters' });
  });

  onSubmit() {
    if (this.signupForm().valid()) {
      console.log(this.model());
    }
  }
}
```

*A signal form — a signal holds the data, and `form()` attaches a validation schema describing the rules for each field.*

Two things distinguish this. First, **the data model comes first**: it's a plain signal holding a plain object, and the form wraps it rather than replacing it. Reading `model()` gives the current values directly, in the shape we declared. Second, **validation is a schema** — a block of rules referencing fields by path, kept together and separate from both the markup and the data.

The template binds fields with the `Control` directive:

```html
<form (submit)="onSubmit()">
  <label>Name</label>
  <input [control]="signupForm.name">
  @if (signupForm.name().touched() && signupForm.name().invalid()) {
    <p class="error">{{ signupForm.name().errors()[0]?.message }}</p>
  }

  <label>Email</label>
  <input [control]="signupForm.email">
  @if (signupForm.email().touched() && signupForm.email().invalid()) {
    <p class="error">{{ signupForm.email().errors()[0]?.message }}</p>
  }

  <button type="submit" [disabled]="signupForm().invalid()">Sign up</button>
</form>
```

*Binding inputs to form fields and reading field state — every piece of state is a signal, so it's read by calling it.*

Field state is signals all the way down: `.value()`, `.valid()`, `.invalid()`, `.touched()`, `.dirty()`, `.errors()`. That means it composes with `computed()` like any other signal, and updates are fine-grained.

**Why this is appealing:** the data model is a plain object we own; validation rules live in one readable block; there's no separate control-object graph to keep in sync with the data; and everything is signals, consistent with the rest of modern Angular.

**Why to be cautious:** it's experimental, the ecosystem hasn't caught up, and the vast majority of existing Angular code and documentation uses reactive forms.

---

## Reactive Forms

The current mainstream choice, and what most professional Angular code uses.

The form is an explicit object built in the class. A **`FormControl`** represents one field; a **`FormGroup`** collects controls into a unit:

```typescript
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule],
  templateUrl: './signup.html'
})
export class Signup {
  signupForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)])
  });

  onSubmit() {
    if (this.signupForm.valid) {
      console.log(this.signupForm.value);
    }
  }
}
```

*A reactive form built explicitly in the class — each control declares its initial value and its validators.*

`FormBuilder` reduces the ceremony:

```typescript
import { inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

export class Signup {
  private fb = inject(FormBuilder);

  signupForm = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });
}
```

*The same form using `FormBuilder` — each field is an array of `[initialValue, validators]`, which is the form most real code uses.*

The template connects to the existing object rather than defining anything:

```html
<form [formGroup]="signupForm" (ngSubmit)="onSubmit()">
  <label>Name</label>
  <input formControlName="name">
  @if (signupForm.controls.name.touched && signupForm.controls.name.invalid) {
    <p class="error">Name is required</p>
  }

  <label>Email</label>
  <input formControlName="email" type="email">
  @if (signupForm.controls.email.touched && signupForm.controls.email.errors) {
    @if (signupForm.controls.email.errors['required']) {
      <p class="error">Email is required</p>
    }
    @if (signupForm.controls.email.errors['email']) {
      <p class="error">Enter a valid email address</p>
    }
  }

  <button type="submit" [disabled]="signupForm.invalid">Sign up</button>
</form>
```

*The template binding to the form defined in the class — `[formGroup]` connects the form, and `formControlName` connects each input by key.*

The pieces: `[formGroup]` on the `<form>` points at the object; `formControlName="name"` matches an input to a control by its key; `(ngSubmit)` fires on submit. Note the template *declares nothing* about the form — the entire structure is in the class, and the template only wires up.

### Built-in Validators

| Validator | Checks |
|---|---|
| `Validators.required` | A value is present |
| `Validators.email` | Looks like an email address |
| `Validators.minLength(n)` / `maxLength(n)` | String length |
| `Validators.min(n)` / `max(n)` | Numeric range |
| `Validators.pattern(regex)` | Matches a regular expression |
| `Validators.requiredTrue` | Is `true` — for checkboxes like terms acceptance |

Custom validators and cross-field validation are an Advanced topic; the built-ins cover a great deal.

### Working With the Form Object

Because the form is a real object we hold, it's fully programmable:

```typescript
this.signupForm.value;                         // { name: '…', email: '…', password: '…' }
this.signupForm.valid;                         // boolean
this.signupForm.reset();                       // back to initial state
this.signupForm.patchValue({ name: 'Ada' });   // update some fields
this.signupForm.setValue({ … });               // update all fields (must be complete)
this.signupForm.controls.email.disable();      // disable one control

this.signupForm.valueChanges.subscribe(v => console.log(v));
this.signupForm.statusChanges.subscribe(s => console.log(s));
```

*The reactive form API — reading state, updating values, and observing changes as they happen.*

`valueChanges` is a genuine advantage. It's an Observable that emits on every change, which makes live search, autosave, and dependent fields straightforward. It's also where RxJS knowledge starts to pay off.

`patchValue` versus `setValue` catches people: `setValue` requires every control and throws if one is missing, while `patchValue` updates whatever is provided. Loading a record from a server usually wants `patchValue`.

---

## Template-Driven Forms

The oldest system, and the simplest for small forms. The form is defined by the markup:

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-signup',
  imports: [FormsModule],
  templateUrl: './signup.html'
})
export class Signup {
  model = { name: '', email: '' };

  onSubmit() {
    console.log(this.model);
  }
}
```

*The class for a template-driven form — just a plain object to hold the data, with no form structure at all.*

```html
<form #signupForm="ngForm" (ngSubmit)="onSubmit()">
  <label>Name</label>
  <input name="name" [(ngModel)]="model.name" required #name="ngModel">
  @if (name.touched && name.invalid) {
    <p class="error">Name is required</p>
  }

  <label>Email</label>
  <input name="email" type="email" [(ngModel)]="model.email" required email #email="ngModel">
  @if (email.touched && email.invalid) {
    <p class="error">A valid email is required</p>
  }

  <button type="submit" [disabled]="signupForm.invalid">Sign up</button>
</form>
```

*A template-driven form — validation comes from HTML attributes, and template reference variables expose the state Angular tracks.*

Three details make this work, and all three are easy to get wrong:

**`name` is mandatory.** Angular uses the `name` attribute as the control's key. An `ngModel` input without a `name` inside a `<form>` throws an error.

**`#ref="ngModel"`** creates a template variable pointing at the `NgModel` directive, not the element. That's what exposes `.valid`, `.touched`, `.errors`. Plain `#name` would give us the `<input>` element instead, which knows nothing about Angular's validation.

**`#form="ngForm"`** does the same at the form level, exposing the aggregate validity used to gate the submit button.

Validation uses HTML attributes — `required`, `email`, `minlength`, `maxlength`, `pattern` — which Angular's directives intercept and turn into real validation rather than leaving to the browser.

### Where It Falls Short

Template-driven forms are fine for a login form or a small filter panel. They strain when:

- The form structure is dynamic — fields added and removed at runtime
- Validation depends on multiple fields
- The logic needs unit testing without rendering the component
- The form is large enough that the structure gets lost in the markup

The core limitation is that the form's shape is implicit. To know what fields exist, we read the HTML, and there's no object to inspect or test.

---

## The Shared Vocabulary

All three systems track the same four things per field. Learning these once transfers everywhere.

| State | Meaning |
|---|---|
| **value** | The field's current value |
| **valid** / **invalid** | Whether it passes its validators |
| **touched** / **untouched** | Whether the user has focused and then left the field |
| **dirty** / **pristine** | Whether the value has been changed from its initial value |

**touched** and **dirty** are different and both useful. *Touched* is about attention — the user visited this field. *Dirty* is about modification — the value differs from where it started. Clicking into a field and tabbing away makes it touched but not dirty.

A form group aggregates these: a group is invalid if any control is invalid, dirty if any control is dirty, touched if any control is touched.

---

## Showing Errors Only After Touched

Every example above guards its error message the same way:

```html
@if (name.touched && name.invalid) {
  <p class="error">Name is required</p>
}
```

*Gating an error message on `touched` so it appears only after the user has interacted with the field.*

This small detail is the difference between a form that feels helpful and one that feels hostile.

An empty required field is invalid the moment the form renders. Without the `touched` check, a new user is greeted by a form covered in red errors before typing a single character. The form is telling them they've done something wrong when they've done nothing at all.

Gating on `touched` means errors appear when the user leaves a field they didn't complete — at the moment the feedback is relevant, and about a field they've actually engaged with.

Two refinements worth knowing:

- **On submit, show everything.** If someone clicks submit without touching a field, they still need to see what's missing. Reactive forms handle this with `this.signupForm.markAllAsTouched()` in the submit handler.
- **`dirty` for a different feel.** Gating on `dirty` shows errors as the user types rather than when they leave. Better for a password strength rule, worse for a required field, since it fires while they're mid-word.

---

## Which to Choose

**On a new project today: reactive forms.** They're stable, they're what the ecosystem documents and answers questions about, they handle everything from a login box to a dynamic multi-step wizard, and every Angular developer knows them. The verbosity is a real cost and a smaller one than being the only project on an unusual choice.

**Template-driven forms** are reasonable for genuinely simple, static forms — a login page, a contact form, a filter panel. They're also what we'll find in older codebases, so we need to read them regardless.

**Signal forms** are worth learning now and adopting carefully. If a project is already fully signal-based, is comfortable tracking an experimental API, and the team can absorb a migration when it stabilizes, they're a good fit. For a team shipping a product on a deadline, reactive forms remain the safer call — and the concepts transfer, since validity, touched, and dirty mean the same thing in all three.

The honest summary: **learn reactive forms properly, be able to read template-driven, and follow signal forms as they mature.**

---

## Key Takeaways

- A form system provides validity, error messages, interaction state, submit gating, grouping, and programmatic control — everything `[(ngModel)]` alone doesn't.
- Three systems exist because each answered the previous one's limits: template-driven (simple, implicit), reactive (explicit, testable), signal forms (explicit, signal-based, experimental).
- Signal forms wrap a data signal with `form()` and a validation schema; field state is signals, read by calling them. Experimental as of Angular 21.
- Reactive forms build `FormControl` and `FormGroup` objects in the class; `FormBuilder` trims the boilerplate. `[formGroup]` and `formControlName` connect the template. Requires `ReactiveFormsModule`.
- `valueChanges` and `statusChanges` make live search, autosave, and dependent fields straightforward. `patchValue` updates some fields; `setValue` requires all of them.
- Template-driven forms use `[(ngModel)]` with a mandatory `name` inside `<form>`, HTML validation attributes, and `#ref="ngModel"` to expose state. Requires `FormsModule`.
- All three share the same vocabulary: value, valid, touched, dirty. Touched means visited; dirty means changed.
- Gate error messages on `touched` so a fresh form isn't covered in errors, and call `markAllAsTouched()` on submit so nothing stays hidden.
- Default to reactive forms on new projects; read template-driven forms in older code; watch signal forms as they stabilize.
