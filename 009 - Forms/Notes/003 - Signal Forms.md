# Signal Forms

**Signal forms** are Angular's newest form system, stable as of Angular 22. Like reactive forms, the form is defined in the class. The difference is what it's built on: the data lives in a plain signal we own, and every piece of form state is a signal too, so a form works with `computed()`, templates and change detection exactly like the rest of a signal-based component.

---

## A Form Model Built on Signals

A signal form starts with a **model**: a writable signal holding an ordinary object with the form's data. **`form()`** wraps it:

```typescript
import { Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required, minLength, email } from '@angular/forms/signals';

interface Suggestion {
  title: string;
  email: string;
  reason: string;
}

@Component({
  selector: 'app-suggest-course',
  imports: [FormField, FormRoot],
  templateUrl: './suggest-course.html',
})
export class SuggestCourse {
  protected model = signal<Suggestion>({ title: '', email: '', reason: '' });

  protected suggestionForm = form(this.model, (path) => {
    required(path.title, { message: 'Tell us which course you would like.' });
    minLength(path.title, 3, { message: 'Use at least 3 characters.' });
    required(path.email, { message: 'We need an email address to reply to.' });
    email(path.email, { message: 'That doesn\'t look like an email address.' });
  });
}
```

*A model signal, and a form over it with a **schema**: a function listing the validation rules for each field.*

Two things stand out compared with the other systems.

**The data comes first.** The model is a plain object in a signal, typed by our own interface. The form doesn't hold a separate copy of the values: typing into a field writes straight into `model`, and setting `model` updates the inputs. Reading `model()` always gives the current data, in the shape we declared.

**Validation is a schema.** The second argument to `form()` receives a `path` object mirroring the model's fields, and calls validator functions on them: `required`, `minLength`, `maxLength`, `min`, `max`, `email` and `pattern`. Each can take a `message`, so the text the user sees is defined next to the rule.

`form()` returns a **field tree**: the form itself, with a property for each field, such as `suggestionForm.title`. The template binds inputs to fields with the **`FormField`** directive:

```html
<form [formRoot]="suggestionForm">
  <label>Course title <input [formField]="suggestionForm.title" /></label>
  <label>Your email <input type="email" [formField]="suggestionForm.email" /></label>
  <label>Why? <textarea [formField]="suggestionForm.reason"></textarea></label>
  <button type="submit">Send suggestion</button>
</form>
```

*`[formField]` connects each input to its field, in both directions. `[formRoot]` connects the `<form>`.*

There's no `name` attribute and no `ngModel`. `[formField]` syncs the value, marks the field touched when the input loses focus, and passes along state such as `required` and `disabled`.

### A Custom Rule

A rule that no built-in covers uses **`validate()`**. It receives a context whose `value` is a signal holding the field's current value, and returns `undefined` when the value is fine, or an error with a `kind` and a `message`:

```typescript
validate(path.title, ({ value }) => {
  const title = value();
  return /[A-Z]/.test(title) && title === title.toUpperCase()
    ? { kind: 'allCaps', message: 'Please don\'t write the title in capitals.' }
    : undefined;
});
```

*A custom rule inside the schema, rejecting a title written entirely in capitals.*

---

## Validation and Form State

Each field's state is read by **calling the field**, which returns its state object, and then calling the signal we want:

| Signal | Holds |
|---|---|
| `suggestionForm.title().value()` | The field's current value |
| `suggestionForm.title().valid()` / `invalid()` | Whether it passes every rule |
| `suggestionForm.title().touched()` | Whether the user has visited it and left |
| `suggestionForm.title().dirty()` | Whether the user has changed it |
| `suggestionForm.title().errors()` | An array of errors, each with a `kind` and a `message` |
| `suggestionForm().valid()` | The whole form's validity, and so on for the other states |

*Field state in signal forms. The vocabulary is the same as in the other systems; every value is a signal.*

Errors carry their message, so the template shows them without a separate `@if` for each rule:

```html
@if (suggestionForm.title().touched()) {
  @for (error of suggestionForm.title().errors(); track error.kind) {
    <p class="error">{{ error.message }}</p>
  }
}
```

*Listing every failed rule's message for a field, once it has been touched.*

Error kinds follow the validator names, so `minLength` reports `kind: 'minLength'`, where the other two systems use the key `minlength`.

Because the state is signals, it composes like any other signal. A `computed()` over `suggestionForm().valid()` and some other signal updates whenever either changes, with no subscriptions involved.

---

## Submitting

**`[formRoot]`** on the `<form>` handles the submit event, prevents the page reload, and runs the form's **submission** options, given as a third argument to `form()`:

```typescript
protected suggestionForm = form(
  this.model,
  (path) => {
    required(path.title, { message: 'Tell us which course you would like.' });
    // … the other rules
  },
  {
    submission: {
      action: async () => {
        console.log('Suggestion sent', this.model());
        this.sent.set(true);
      },
    },
  },
);
```

*The form's submit action. It runs only when every field is valid.*

When the form is **invalid**, submitting doesn't run `action`. Instead it marks every field as touched, so every touched-gated error appears, the same job `markAllAsTouched()` does in a reactive form. An optional `onInvalid` function runs in that case too, for something like focusing the first bad field.

`action` is an `async` function, so it can wait for a request to finish. It can also return errors from the server, each naming the field it belongs to, and the form shows them like any other validation error.

To start over, set the model and reset the form's state:

```typescript
this.model.set({ title: '', email: '', reason: '' });
this.suggestionForm().reset();
```

*Clearing the data, then marking every field pristine and untouched again.*

`reset()` resets state only; the values come from the model, which we set ourselves.

---

## Choosing Between Template-Driven, Reactive and Signal Forms

All three systems track the same things (value, valid, touched, dirty, errors) and do the same jobs. They differ in where the form is defined and what shape its state takes:

| | Template-driven | Reactive | Signal forms |
|---|---|---|---|
| Form defined in | The template | The class | The class |
| Data lives in | Our signals, via `ngModel` | The form's controls | Our model signal |
| Rules written as | HTML attributes | `Validators` functions | A schema |
| State exposed as | Directive properties | Control properties and observables | Signals |
| Import | `FormsModule` | `ReactiveFormsModule` | `@angular/forms/signals` |

*The three form systems side by side.*

- **Template-driven forms** suit small, fixed forms, where defining everything in the markup keeps the code short. They strain when the form is large, dynamic, or needs logic we want to test in the class.
- **Reactive forms** are what most existing Angular applications use, from simple forms to large dynamic ones. They're explicit and testable, at the cost of more code, and their state doesn't plug into signals directly.
- **Signal forms** keep the explicitness of reactive forms with less ceremony, and fit naturally into a component built on signals. They're the newest of the three, so far fewer existing apps, libraries and answers online use them.

A practical rule: in an existing app, follow the form system it already uses, since a codebase that mixes them is harder to work in. In new signal-based code, signal forms are the natural fit, and template-driven forms remain fine for a quick, small form. Whichever we use, the concepts carry over: a touched-gated error, a disabled submit, or a custom rule means the same thing in all three.

---

## Key Takeaways

- Signal forms, stable as of Angular 22, wrap a model signal with `form()`. The data stays in our own plain object, and typing writes straight into it.
- Validation is a schema: `required`, `minLength`, `min`, `email` and the rest are called on paths, each with an optional `message`. `validate()` adds a custom rule.
- `[formField]` binds an input to a field and `[formRoot]` binds the `<form>`, both from `@angular/forms/signals`.
- Field state is signals: `field().valid()`, `touched()`, `dirty()` and `errors()`, where each error has a `kind` and a `message`.
- The `submission` option's `action` runs only for a valid form. Submitting an invalid one marks every field touched instead.
- All three systems share one vocabulary. Follow an existing app's choice; reach for signal forms in new signal-based code, and template-driven forms for small, simple ones.
