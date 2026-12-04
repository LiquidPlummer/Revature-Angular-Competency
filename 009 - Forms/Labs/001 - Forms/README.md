# Forms

In this lab we'll build an **Add a Course** form that checks its input before anything reaches the server. It will show each error only after the user has visited a field, keep the submit button disabled until the form is valid, and on submit create the course through the Course API and refresh the list. We'll cover template-driven forms: `FormsModule`, `ngModel` with `name`, `#form="ngForm"` and `#field="ngModel"`, the `required`, `minlength` and `min` validation attributes, valid, dirty and touched state, and `(ngSubmit)`.

## Prerequisites

| Software | Required Version |
|---|---|
| Node.js | ^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0 |
| Angular CLI | 22.3.x |
| TypeScript | >=6.0.0 <6.1.0 |
| RxJS | ^6.5.3 \|\| ^7.4.0 |
| JDK | 21 or later, for the Course API |

Check what's installed:

```bash
node --version
ng version
java -version
```

*Confirming the Node.js, Angular CLI and Java versions.*

If the Angular CLI isn't installed, or `ng version` reports an older major version, install the current one globally:

```bash
npm install -g @angular/cli
```

*Installing (or upgrading) the Angular CLI globally.*

### Starting the Course API

The Course API is in the `Course API` folder at the root of the course materials. Open a terminal there and run:

```bash
./mvnw spring-boot:run
```

*Building and starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

It's ready when the log shows `Tomcat started on port 8080`. Leave it running for the whole lab. It keeps its data in memory, so **restarting it resets the catalog** to its five starting courses.

### Getting the Project Running

In a second terminal, from this lab's folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open <http://localhost:4200>, and open the browser's dev tools (**F12**) on the **Console** tab.

## Where We're Starting From

The page shows a **Course Catalog** heading, a table of the five courses from the Course API, and an **Add a Course** heading with nothing under it. That empty area is ours.

- **`CourseService`** (`src/app/course-service.ts`) has `getAll()` and `create()`, both returning observables from `HttpClient`.
- **`CourseList`** (`src/app/course-list/`) loads the courses into a signal in its `load()` method, shows them in the table, and places `<app-add-course (added)="load()" />` underneath, so the table reloads whenever `AddCourse` emits `added`.
- **`AddCourse`** (`src/app/add-course/`) already injects `CourseService` and declares the `added` output. Its template has only the heading, inside a `<section>`. Its stylesheet has rules for `label` and for an `error` class, ready for the form.
- **`Course`** and **`NewCourse`** (`src/app/course.ts`) describe a course; a `NewCourse` has no `id`, because the server assigns one.

## Guided Walkthrough

### Step 1: Hold the Values in Signals

A template-driven form keeps its data wherever we bind it. We'll use a signal per field, as `[(ngModel)]` has done since the Signals and Data Binding unit.

In `src/app/add-course/add-course.ts`, add `signal` to the `@angular/core` import:

```typescript
import { Component, inject, output, signal } from '@angular/core';
```

*Importing `signal` alongside what's already used.*

And add the fields below the `added` output:

```typescript
protected title = signal('');
protected instructor = signal('');
protected startDate = signal('');
protected tuition = signal(1000);
protected seatsLeft = signal(20);
```

*One signal per course field, with sensible starting values for the numbers.*

`startDate` is a string because the Course API sends and expects dates as `YYYY-MM-DD` strings, which is also what a date input produces.

### Step 2: Build the Form

Forms features come from `FormsModule`. We'll also use the `json` pipe to watch the form's value as we work. Add the imports at the top of `add-course.ts`:

```typescript
import { JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
```

*`FormsModule` provides `ngModel` and the form directives; `JsonPipe` displays an object as JSON.*

And list them in the component's `imports`:

```typescript
imports: [FormsModule, JsonPipe],
```

*Making `ngModel`, the form directives and the `json` pipe available to the template.*

Now replace `add-course.html` with a form:

```html
<section>
  <h2>Add a Course</h2>

  <form #courseForm="ngForm">
    <label>Title <input name="title" [(ngModel)]="title" /></label>
    <label>Instructor <input name="instructor" [(ngModel)]="instructor" /></label>
    <label>Start date <input name="startDate" type="date" [(ngModel)]="startDate" /></label>
    <label>Tuition <input name="tuition" type="number" [(ngModel)]="tuition" /></label>
    <label>Seats <input name="seatsLeft" type="number" [(ngModel)]="seatsLeft" /></label>
  </form>

  <p>Form value: {{ courseForm.value | json }}</p>
</section>
```

*Five fields bound to the signals, and a line showing the value the form has collected.*

Save. Under the fields, "Form value:" shows an object with five keys: `title`, `instructor`, `startDate`, `tuition` and `seatsLeft`. Type in a field and the object updates.

That object is a **form** Angular assembled from the markup. Inside a `<form>`, `FormsModule` attaches an **`NgForm`** directive to the form element, and every `ngModel` registers with it as a **control**, keyed by its **`name`** attribute. **`#courseForm="ngForm"`** is a template reference variable pointing at that `NgForm`, which is how the last line reads `courseForm.value`.

`type="number"` makes `ngModel` hand our signals numbers rather than strings: the value shows `"tuition": 1000`, not `"1000"`.

**Try it:** delete `name="title"` from the title input and save. The Console shows `NG01352: If ngModel is used within a form tag, either the name attribute must be set or the form control must be defined as 'standalone'`. Without a name, the control has no key to register under. Put the `name` back and save.

### Step 3: Add Validation Rules

Validation rules in a template-driven form are attributes on the inputs. Update the five inputs:

```html
<label>Title <input name="title" [(ngModel)]="title" required minlength="3" /></label>
<label>Instructor <input name="instructor" [(ngModel)]="instructor" required /></label>
<label>Start date <input name="startDate" type="date" [(ngModel)]="startDate" required /></label>
<label>Tuition <input name="tuition" type="number" [(ngModel)]="tuition" required min="0" /></label>
<label>Seats <input name="seatsLeft" type="number" [(ngModel)]="seatsLeft" required min="0" /></label>
```

*Every field is required; the title needs three characters; tuition and seats can't be negative.*

These look like the browser's own HTML validation, but `FormsModule` takes them over: it turns each into an Angular **validator**, a check that runs whenever the value changes, and adds `novalidate` to the form so the browser's pop-up messages stay out of the way. What to show, and when, is now up to us.

Let's see the result. Update the line under the form:

```html
<p>Form: {{ courseForm.valid ? 'valid' : 'invalid' }}, value {{ courseForm.value | json }}</p>
```

*Showing the whole form's validity next to its value.*

Save. The line says "invalid", because the title, instructor and start date are empty. Fill in all three, with a title of at least three characters, and it changes to "valid". Set tuition to `-1`, and it's "invalid" again. A form is valid only when every control is.

### Step 4: Watch a Field's State

Each control tracks three things, each with an opposite:

| State | Opposite | Meaning |
|---|---|---|
| `valid` | `invalid` | The value passes every validator. |
| `dirty` | `pristine` | The user has changed the value. |
| `touched` | `untouched` | The user has focused the field and then left it. |

*The state every control tracks.*

To read a control's state, we need a reference to its `NgModel` directive. Add **`#titleField="ngModel"`** to the title input:

```html
<label>
  Title
  <input name="title" [(ngModel)]="title" required minlength="3" #titleField="ngModel" />
</label>
```

*`#titleField="ngModel"` refers to the field's `NgModel` directive, not the `<input>` element.*

A plain `#titleField` would give us the `<input>` element, which knows nothing about Angular's validators. The `="ngModel"` part asks for the directive.

Add a second line below the first:

```html
<p>Title field: valid {{ titleField.valid }}, dirty {{ titleField.dirty }}, touched {{ titleField.touched }}</p>
```

*The title control's state, live.*

Save, and reload the page so the form starts fresh. The line reads "valid false, dirty false, touched false".

1. Click into **Title** and press **Tab** without typing. Now it's "touched true", but still "dirty false": we visited the field without changing it.
2. Type `An`. It's "dirty true", and still "valid false", because two characters fail `minlength`.
3. Type a longer title. "valid true".

**Touched** and **dirty** answer different questions. Touched is about attention: the user has been to the field. Dirty is about change: they typed something.

### Step 5: Show the Title's Errors

An empty title is invalid from the moment the page loads. If we showed an error whenever it was invalid, the user would see red before typing anything, which tells them they've done something wrong when they haven't. Instead, we'll show errors only once the field is **touched**.

Below the title's `<label>`, add:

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

*A message for each failed rule, shown only once the user has visited the field.*

**`errors`** is `null` when the field is valid. Otherwise it's an object with a key for each failed validator, such as `{ required: true }` or `{ minlength: { requiredLength: 3, actualLength: 2 } }`. The `?.` handles the `null` case, and `['required']` reads a key.

Save and reload. No errors show. Click into **Title** and tab out: "A title is required." appears. Type `An`: the message switches to "The title needs at least 3 characters." Type a full title, and it's gone.

### Step 6: Show the Other Fields' Errors

The other four fields follow the same pattern, each with its own reference variable. For the instructor:

```html
<label>
  Instructor
  <input name="instructor" [(ngModel)]="instructor" required #instructorField="ngModel" />
</label>
@if (instructorField.touched && instructorField.invalid) {
  <p class="error">An instructor is required.</p>
}
```

*The instructor has only one rule, so one message covers it.*

Do the same for the remaining three fields: add `#startDateField="ngModel"`, `#tuitionField="ngModel"` and `#seatsField="ngModel"` to their inputs, and below each label, a touched-gated message: "A start date is required.", "Tuition must be zero or more." and "Seats must be zero or more."

Save and reload. Click through all five fields with **Tab**, without typing. The title, instructor and start date show their messages; tuition and seats don't, because they start with valid numbers. Set tuition to `-1` and tab out: "Tuition must be zero or more."

### Step 7: Submit the Form

Now the form needs a way to send the course. Inside the `<form>`, after the last field, add a submit button:

```html
<button type="submit" [disabled]="courseForm.invalid">Add course</button>
```

*A submit button that stays disabled while any field is invalid.*

And handle submission on the `<form>` element itself:

```html
<form #courseForm="ngForm" (ngSubmit)="save(courseForm)">
```

*Calling `save()` with the form when it's submitted.*

**`(ngSubmit)`** runs when the form is submitted, whether by clicking a `type="submit"` button or by pressing **Enter** in a field. It's handled by `NgForm`, which also stops the browser from reloading the page, as a plain HTML form submission would.

In `add-course.ts`, import `NgForm` and `NewCourse`:

```typescript
import { FormsModule, NgForm } from '@angular/forms';
import { Course, NewCourse } from '../course';
```

*`NgForm` is the type of `courseForm`; `NewCourse` is the shape `create()` expects.*

And add the method:

```typescript
protected save(form: NgForm) {
  const course: NewCourse = {
    title: this.title(),
    instructor: this.instructor(),
    startDate: this.startDate(),
    tuition: this.tuition(),
    seatsLeft: this.seatsLeft(),
  };

  this.courseService.create(course).subscribe((created) => {
    this.added.emit(created);
    form.resetForm();
  });
}
```

*Building a course from the signals, posting it, then telling the list and clearing the form.*

The values are already in the signals, because `[(ngModel)]` kept them in sync, so `save()` only gathers them. When the server responds, `added.emit()` tells `CourseList` to reload, and **`resetForm()`** returns the form to pristine and untouched.

Save, fill in a valid course, and click **Add course**. The course appears at the bottom of the table. But look at the form: **Tuition** and **Seats** are empty too, and the value line shows `null` for every field. Called with no argument, `resetForm()` sets every control's value to `null`, and `[(ngModel)]` writes that `null` into our signals.

Pass the starting values instead, keyed by each field's `name`:

```typescript
form.resetForm({ title: '', instructor: '', startDate: '', tuition: 1000, seatsLeft: 20 });
```

*Resetting the form's state and putting back the values it started with.*

Save, and add another course. This time the table gains the course, the form returns to empty text fields with `1000` and `20`, the button disables again, and no error messages show, because no field is touched any more.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here and in earlier units.

### Exercise 1: When the Server Says No

Our rules and the server's rules aren't quite the same. Enter a title of three spaces, fill in the rest, and click **Add course**. The form thinks it's valid, but nothing is added: open the Network tab and find out what the server answered, and why. Then handle it. When `create()` fails, show the server's message for each invalid field above the button (the HttpClient unit showed where the server puts them), and keep the form's values so the user can fix them.

### Exercise 2: Explain a Refused Submit

A disabled button doesn't say what's wrong, and a user who never touched the start date won't see its message. Change the form so the button is always enabled, and every error appears once the user tries to submit. `NgForm` has a `submitted` property that becomes `true` on a submit attempt; use it in each field's condition alongside `touched`, and make `save()` return without saving when the form is invalid.

### Exercise 3: More Rules

Add three rules, each with its own message: a title of at most 60 characters, at most 200 seats, and an instructor name of at least two words (look up the `pattern` attribute, and work out the regular expression it needs). Check that each message appears only for its own rule, and that the button stays disabled while any rule fails.
