# Answer Key: Forms

## 001 - Template-Driven Forms

**Q1:** Why must every `ngModel` inside a `<form>` have a `name` attribute, when an `ngModel` outside a form works without one?

**A:** Inside a `<form>`, `FormsModule` attaches an **`NgForm`** directive, and each `ngModel` **registers itself with that form as a control**. The form keys its controls by the `name` attribute, so a control without a name has nowhere to go. Outside a form there's no form to register with, so `ngModel` just syncs a value. Angular fails loudly rather than guessing:

```text
NG01352: If ngModel is used within a form tag, either the name attribute must be set
or the form control must be defined as 'standalone'
```

Discussion point: the `name` is also the key used everywhere else: in `courseForm.value`, and in the object passed to `resetForm({...})`.

---

**Q2:** `FormsModule` turns off the browser's own validation and runs the validation attributes itself. What do we gain from that?

**A:** **Control over the feedback.** `FormsModule` adds `novalidate` to the `<form>`, so the browser's validation bubbles never appear, and turns `required`, `minlength`, `min` and the rest into Angular **validators**. Their results land in each control's state (`valid`, `errors`), which the template can read. We decide what each message says, where it appears, and when: after the field is touched, after a submit attempt, or as the user types. The browser's bubbles offer none of that, look different in every browser, and only appear on submit.

---

**Q3:** Why does reading a field's validation state need `#titleField="ngModel"` rather than a bare `#titleField`?

**A:** A bare **template reference variable** refers to the **element**: here the `<input>`, which knows nothing about Angular validators. Assigning it a directive's **export name** (`="ngModel"`) makes it refer to that **directive instance** instead, the `NgModel` that holds `valid`, `touched`, `dirty` and `errors`. The same applies to `#courseForm="ngForm"` on the `<form>`.

```html
<input name="title" [(ngModel)]="title" required minlength="3" #titleField="ngModel" />
```

---

**Q4:** Why should an error message wait until its field is touched, rather than appear whenever the field is invalid?

**A:** A required field is **invalid the moment the form renders**, so gating on validity alone shows a fresh form covered in errors before the user has done anything. **`touched`** means the user visited the field and left it, so a touched-gated error is feedback about something they actually did.

```html
@if (titleField.touched && titleField.invalid) { … }
```

Discussion point: the same pattern appears in all three form systems; only the syntax for reading the state changes.

---

**Q5:** Gating errors on `dirty` shows them while the user types. What does it miss that gating on `touched` catches?

**A:** A **skipped** field. **`dirty`** means the value was changed; **`touched`** means the field was visited and left. Clicking into a required field and tabbing straight out leaves it empty and **pristine** but touched, so only a `touched` gate reveals the "required" error. `dirty` suits rules the user is working toward as they type, like a minimum length, but it can't report a field nobody typed in.

---

**Q6:** Why do we pass the starting values to `resetForm()` instead of calling it with no argument?

**A:** With no argument, **`resetForm()`** resets the state (untouched, pristine) and sets every value to **`null`**, which `[(ngModel)]` writes straight into the component's signals. A signal typed as `string` or `number` now holds `null`, and the inputs show empty instead of their defaults (a tuition of `1000` becomes blank). Passing the starting values, keyed by each field's `name`, resets the state and restores the values in one call:

```typescript
form.resetForm({ title: '', instructor: '', tuition: 1000 });
```

Discussion point: TypeScript can't catch the `null`, because it arrives at runtime through the binding.

---

**Q7:** What does a disabled submit button fail to tell the user, and how does `submitted` help?

**A:** It doesn't say **which field is the problem**. A user who never touched a required field sees a greyed-out button and no error, because every error is gated on `touched`. **`NgForm.submitted`** becomes `true` once a submit is attempted, so leaving the button enabled and widening each gate to `touched || submitted` reveals every error at the moment the user tries to submit. The handler then checks `form.invalid` and returns early.

```html
@if (titleField.invalid && (titleField.touched || courseForm.submitted)) { … }
```

---

**Q8:** Why do template-driven forms strain as a form grows larger or more dynamic?

**A:** The form's structure is **implied by the markup**: there's no form object in the class. That keeps small forms short, but it means there's nothing to inspect or unit test without rendering, a rule that compares two fields has no natural place to live, and adding or removing fields at runtime means manipulating the template. Reactive and signal forms define the form in the class to address exactly that.

---

## 002 - Reactive Forms

**Q1:** A reactive form is an object built in the class. What does that let us do that a template-driven form doesn't?

**A:** Read and change the form **from code**, without rendering anything. The class holds the **`FormGroup`**, so it can check `courseForm.valid`, read `value` or `getRawValue()`, call `markAllAsTouched()`, `reset()` or `patchValue()`, and the structure and rules can be unit tested directly. The template only connects inputs to controls that already exist (`[formGroup]`, `formControlName`); it holds no `name`s, no validation attributes and no `ngModel`.

Discussion point: this explicitness is why reactive forms are the system most existing Angular code uses, especially for large or dynamic forms.

---

**Q2:** Why do most reactive forms use `fb.nonNullable` to build their controls?

**A:** By default, resetting a control sets its value to **`null`**, so each control's type includes `null` (`string | null`). With **`fb.nonNullable`**, `reset()` returns each control to its **starting value**, so the types are exactly `string` and `number`, and the values we read never need a `null` check.

```typescript
protected courseForm = this.fb.nonNullable.group({
  title: ['', [Validators.required, Validators.minLength(3)]],
  tuition: [1000, [Validators.required, Validators.min(0)]],
});
```

Discussion point: this is the reactive-forms version of the template-driven `resetForm()` null trap, solved once at construction.

---

**Q3:** Why doesn't a misspelled `formControlName` fail the build?

**A:** **`formControlName`** is a plain **string attribute**, matched against the group's keys **at runtime** when the directive initializes. The template compiler doesn't check it against the `FormGroup`'s type. The typo fails as soon as the form renders, and the error names the controls that do exist:

```text
NG01055: Cannot find control with path: 'titel'. Controls that do exist at this level: ...
```

---

**Q4:** Why is a validator that needs a setting, such as a word limit, written as a function that returns a validator?

**A:** Angular calls a **validator** with exactly one argument, the control, and expects `null` or an errors object back. A setting has to reach the validator some other way, so a **factory** takes the setting and returns a validator that **closes over** it. That's the same shape as `Validators.minLength(3)`:

```typescript
export function maxWords(limit: number): ValidatorFn {
  return (control) => {
    const words = control.value.trim().split(/\s+/).length;
    return words > limit ? { maxWords: { limit, actual: words } } : null;
  };
}
```

Discussion point: putting the setting and the actual value in the errors object (`{ limit, actual }`) lets the template build a specific message, as `minlength` does with `requiredLength`.

---

**Q5:** Why does an edit form call `reset()` with the loaded or saved record, rather than just setting the values?

**A:** **`reset(values)`** sets the values **and** marks the form **pristine and untouched**, so the loaded record becomes the form's **baseline**. Afterward, `dirty` means "changed since loading", which is what an edit form needs for things like enabling a Save button or warning about unsaved changes. Setting the values alone (for example with `patchValue()`) changes the values but leaves the state as it was: after a successful save, the form would still be dirty and touched, as if the user had unsaved changes.

---

**Q6:** Why does a reactive form's submit handler call `markAllAsTouched()` when the form is invalid?

**A:** Errors are gated on **`touched`**, so a user who clicks Save without visiting some fields sees nothing explaining why the save didn't happen. **`markAllAsTouched()`** marks every control as touched, so every relevant error appears at once, and the handler returns without saving.

```typescript
if (this.courseForm.invalid) {
  this.courseForm.markAllAsTouched();
  return;
}
```

Discussion point: this is the reactive-forms counterpart of the template-driven `submitted` approach, and signal forms do it automatically on an invalid submit.

---

## 003 - Signal Forms

**Q1:** Where does a signal form's data live, and how does that differ from a reactive form?

**A:** In a **model signal** we own: a writable signal holding a plain object typed by our own interface. **`form()`** wraps it without keeping a separate copy, so typing writes straight into the model, setting the model updates the inputs, and `model()` always returns the current data in the shape we declared. In a reactive form the values live **inside the form's controls**, and we read them out with `value` or `getRawValue()`.

```typescript
protected model = signal<Suggestion>({ title: '', email: '', reason: '' });
protected suggestionForm = form(this.model, (path) => { … });
```

---

**Q2:** Why can a signal form show a field's errors with a single `@for`, where the other systems use an `@if` per rule?

**A:** Each validator in the **schema** takes its own **`message`**, and each error carries it, alongside its `kind`. The template doesn't need to know which rules exist to word them; it lists whatever errors the field has. In the other systems an error is just a key (`{ minlength: {...} }`), so the template maps each key to its text with its own `@if`.

```html
@if (suggestionForm.title().touched()) {
  @for (error of suggestionForm.title().errors(); track error.kind) {
    <p class="error">{{ error.message }}</p>
  }
}
```

Discussion point: the message text lives next to its rule, so adding a rule doesn't mean editing the template.

---

**Q3:** What does it gain us that every piece of a signal form's state is a signal?

**A:** Form state **composes like any other signal**. A `computed()` over `suggestionForm().valid()` and another signal updates whenever either changes, templates read the state with the same change detection as the rest of the component, and there are no subscriptions to manage. Reactive forms expose state as plain properties plus observables (`valueChanges`), which don't plug into signals directly.

---

**Q4:** Why does starting a signal form over take two steps, setting the model and calling `reset()`?

**A:** Values and state live in different places. The **values** are in our model signal, so we set them ourselves. The **state** (touched, dirty) belongs to the form, and **`reset()`** clears it but leaves the values alone. Calling only `reset()` keeps the old data; only setting the model leaves every field touched, so the errors for the now-empty fields appear immediately.

```typescript
this.model.set({ title: '', email: '', reason: '' });
this.suggestionForm().reset();
```

---

**Q5:** Why is it usually better to add a new form to an existing app in the form system it already uses, even when signal forms would suit the form?

**A:** All three systems do the same jobs with the same vocabulary, so the gain from switching one form is small, while a codebase that **mixes form systems** is harder to work in: every developer has to know all of them, and two forms doing the same job look different. Signal forms are also the **newest** system, so fewer libraries and examples support them. In **new signal-based code**, signal forms are the natural fit, and template-driven forms remain fine for a quick, small form.
