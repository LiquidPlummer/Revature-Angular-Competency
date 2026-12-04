# Reading Questions: Forms

## 001 - Template-Driven Forms

1. Why must every `ngModel` inside a `<form>` have a `name` attribute, when an `ngModel` outside a form works without one?
2. `FormsModule` turns off the browser's own validation and runs the validation attributes itself. What do we gain from that?
3. Why does reading a field's validation state need `#titleField="ngModel"` rather than a bare `#titleField`?
4. Why should an error message wait until its field is touched, rather than appear whenever the field is invalid?
5. Gating errors on `dirty` shows them while the user types. What does it miss that gating on `touched` catches?
6. Why do we pass the starting values to `resetForm()` instead of calling it with no argument?
7. What does a disabled submit button fail to tell the user, and how does `submitted` help?
8. Why do template-driven forms strain as a form grows larger or more dynamic?

## 002 - Reactive Forms

1. A reactive form is an object built in the class. What does that let us do that a template-driven form doesn't?
2. Why do most reactive forms use `fb.nonNullable` to build their controls?
3. Why doesn't a misspelled `formControlName` fail the build?
4. Why is a validator that needs a setting, such as a word limit, written as a function that returns a validator?
5. Why does an edit form call `reset()` with the loaded or saved record, rather than just setting the values?
6. Why does a reactive form's submit handler call `markAllAsTouched()` when the form is invalid?

## 003 - Signal Forms

1. Where does a signal form's data live, and how does that differ from a reactive form?
2. Why can a signal form show a field's errors with a single `@for`, where the other systems use an `@if` per rule?
3. What does it gain us that every piece of a signal form's state is a signal?
4. Why does starting a signal form over take two steps, setting the model and calling `reset()`?
5. Why is it usually better to add a new form to an existing app in the form system it already uses, even when signal forms would suit the form?
