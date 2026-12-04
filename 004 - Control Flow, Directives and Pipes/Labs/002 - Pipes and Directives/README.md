# Pipes and Directives

In this lab we'll take a course list that shows its data raw and make it presentable. We'll cover the built-in `titlecase`, `date`, `currency` and `uppercase` pipes, pipe parameters and chaining, a custom pipe with `transform()`, class and style bindings, and a custom attribute directive that uses the `host` property.

By the end, every course shows a readable title, date and price, a seat-status label from our own pipe, a seats bar, and a highlight when the mouse is over it.

## Prerequisites

| Software | Required Version |
|---|---|
| Node.js | ^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0 |
| Angular CLI | 22.3.x |
| TypeScript | >=6.0.0 <6.1.0 |
| RxJS | ^6.5.3 \|\| ^7.4.0 |

Check what's installed:

```bash
node --version
ng version
```

*Confirming the Node.js version and the Angular CLI version.*

If the Angular CLI isn't installed, or `ng version` reports an older major version, install the current one globally:

```bash
npm install -g @angular/cli
```

*Installing (or upgrading) the Angular CLI globally.*

### Getting the Project Running

From this lab's folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open <http://localhost:4200>. Leave `ng serve` running while we work; it rebuilds and refreshes the browser every time we save a file.

## Where We're Starting From

The page shows a **Course Catalog** heading and five courses, rendered with `@for`. The data is all there, but it looks like a database dump. The first course reads:

```
intro to angular
Taught by elena marsh
Starts 2027-01-20T09:00:00
Tuition: 895
Seats left: 5
```

The project has a `CourseList` component, already nested inside `App`, and a `Course` interface in `src/app/course.ts`. The catalog is a signal in `src/app/course-list/course-list.ts`, with every title and name stored in lowercase. Most of our work happens in `src/app/course-list/`, plus one new pipe file and one new directive file.

## Guided Walkthrough

### Step 1: Import a Pipe, Then Use It

A **pipe** transforms a value for display, using the `|` character: the value on the left goes into the pipe, and whatever the pipe returns is what renders. Let's start with the titles.

In `src/app/course-list/course-list.html`, change the title line:

```html
<h3>{{ course.title | titlecase }}</h3>
```

*Passing each title through the `titlecase` pipe.*

Save. The build fails with `NG8004: No pipe found with name 'titlecase'`. Built-in pipes come from `@angular/common`, and like components, a pipe must be in the `imports` of the component whose template uses it.

At the top of `course-list.ts`, add the import:

```typescript
import { TitleCasePipe } from '@angular/common';
```

*Importing the class behind the `titlecase` pipe.*

And put it in the component's `imports` array:

```typescript
imports: [TitleCasePipe],
```

*Making the pipe available to this component's template.*

Save. The build succeeds and "intro to angular" now reads **Intro To Angular**. The class is `TitleCasePipe`, but the template uses the pipe's name, `titlecase`.

Apply the same pipe to the instructor line:

```html
<p>Taught by {{ course.instructor | titlecase }}</p>
```

*Title-casing each instructor's name.*

Save. "elena marsh" becomes **Elena Marsh**. Notice "Typescript Fundamentals" and "Version Control With Git": `titlecase` simply capitalizes every word, which is right for names and only roughly right for titles.

Look at `CATALOG` in `course-list.ts`: the strings are still lowercase. A pipe changes only what the user sees, never the data.

### Step 2: Format Dates with `date` and Parameters

Add `DatePipe` to the `@angular/common` import and to the `imports` array:

```typescript
import { DatePipe, TitleCasePipe } from '@angular/common';
```

```typescript
imports: [DatePipe, TitleCasePipe],
```

*Importing the `date` pipe alongside `titlecase`.*

Then change the start date line:

```html
<p>Starts {{ course.startDate | date }}</p>
```

*Formatting the start date with the default format.*

Save. `2027-01-20T09:00:00` becomes **Jan 20, 2027**. The `date` pipe accepts a `Date`, a timestamp or a date string like ours, which is how dates usually arrive from a server.

Most pipes take **parameters**, written after the pipe name and separated by colons. Change the line again:

```html
<p>Starts {{ course.startDate | date: 'fullDate' }} at {{ course.startDate | date: 'shortTime' }}</p>
```

*Two named date formats: the full date, and the time only.*

Save. The first course now reads **Starts Wednesday, January 20, 2027 at 9:00 AM**. Named formats include `'short'`, `'medium'`, `'longDate'` and `'shortTime'`, and the pipe also accepts a custom pattern such as `'MM/dd/yyyy'`. Try one or two, then put `'fullDate'` back.

### Step 3: Format Money with `currency`

Add `CurrencyPipe` the same way:

```typescript
import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
```

```typescript
imports: [CurrencyPipe, DatePipe, TitleCasePipe],
```

*Importing the `currency` pipe.*

And change the tuition line:

```html
<p>Tuition: {{ course.tuition | currency }}</p>
```

*Formatting tuition as currency, with the default settings.*

Save. `895` becomes **$895.00**, and Web Accessibility's `1250` becomes **$1,250.00**: the pipe adds the symbol, the grouping and two decimal places.

Our tuitions are whole dollars, so the cents are noise. `currency` takes several parameters: the currency code, how to display it, and a **digits format**:

```html
<p>Tuition: {{ course.tuition | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
```

*Asking for US dollars, shown as a symbol, with no decimal places.*

Save. The first course now shows **$895**. The digits format reads `minIntegerDigits.minFractionDigits-maxFractionDigits`, so `'1.0-0'` means at least one digit before the decimal point and none after it.

### Step 4: Write a Custom Pipe

Built-in pipes cover common formatting. For something specific to our app, we write our own. We'll turn each seat count into a status label: "Full", "Almost full" or "Open".

In a second terminal, from the lab's folder, generate the pipe:

```bash
ng generate pipe seat-status
```

*Generating a custom pipe. This creates `src/app/seat-status-pipe.ts` with a class named `SeatStatusPipe`.*

The generated file is a skeleton:

```typescript
@Pipe({
  name: 'seatStatus',
})
export class SeatStatusPipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }
}
```

*The generated pipe. `name` is what templates write after the `|`.*

- **`name`** is the pipe's name in templates. It's separate from the class name.
- **`transform()`** does the work. Its first parameter is the piped value, and any further parameters are the ones passed after colons. The `PipeTransform` interface requires it.

Replace the `transform()` method with a real implementation:

```typescript
transform(seatsLeft: number, almostFullAt = 3): string {
  if (seatsLeft === 0) {
    return 'Full';
  }
  return seatsLeft <= almostFullAt ? 'Almost full' : 'Open';
}
```

*A seat count in, a label out. The optional second parameter sets the "almost full" threshold.*

Typing the parameters as `number` and the result as `string` means Angular will check every template that uses the pipe, and report it if we pipe in something that isn't a number.

A custom pipe is imported by class from its own file. In `course-list.ts`:

```typescript
import { SeatStatusPipe } from '../seat-status-pipe';
```

```typescript
imports: [CurrencyPipe, DatePipe, TitleCasePipe, SeatStatusPipe],
```

*Making our pipe available to the course list's template.*

Then change the seats line:

```html
<p>Seats left: {{ course.seatsLeft }} ({{ course.seatsLeft | seatStatus }})</p>
```

*Showing the count and the pipe's label side by side.*

Save. The labels read Open, Almost full, Full, Open and Almost full, down the list.

Now pass the threshold as a parameter, just like the built-in pipes:

```html
<p>Seats left: {{ course.seatsLeft }} ({{ course.seatsLeft | seatStatus: 5 }})</p>
```

*Raising the "almost full" threshold to five seats.*

Save. Intro to Angular, with 5 seats left, now reads **Almost full**.

### Step 5: Chain Pipes

**Chaining** passes one pipe's result into the next, left to right. Let's make the status label stand out in capitals.

Add `UpperCasePipe` to the `@angular/common` import and the `imports` array, then extend the seats line:

```html
<p>Seats left: {{ course.seatsLeft }} ({{ course.seatsLeft | seatStatus: 5 | uppercase }})</p>
```

*The number goes into `seatStatus`, and its label goes into `uppercase`.*

Save. The first course reads **Seats left: 5 (ALMOST FULL)**. Read the chain left to right: take the seat count, turn it into a label with a threshold of 5, then capitalize the label. Order matters, because each pipe receives what the one before returned. `uppercase` needs a string, and `seatStatus` is what turns the number into one.

### Step 6: Class and Style Bindings

Full courses should look unavailable, and a bar under each course should show how many seats remain. Both are jobs for special forms of property binding.

In `course-list.html`, add a class binding to the `<article>` tag:

```html
<article [class.full]="course.seatsLeft === 0">
```

*Adding the `full` class only when a course has no seats left.*

And add a bar as the last element inside the `<article>`, after the seats line:

```html
<div class="seats-bar" [style.width.px]="course.seatsLeft * 10"></div>
```

*A bar 10 pixels wide per remaining seat.*

Then give both a look in `course-list.css`:

```css
.full {
  color: gray;
}

.seats-bar {
  height: 0.5rem;
  background-color: steelblue;
}
```

*The stylesheet decides what "full" looks like; the binding decides which elements get it.*

Save. Web Accessibility turns grey, and each course has a blue bar: 50 pixels for Intro to Angular, 240 for Database Design, and none at all for Web Accessibility.

- **`[class.full]`** adds the `full` class when its expression is truthy and removes it when it's falsy. It touches only that one class, so it combines freely with a static `class` attribute.
- **`[style.width.px]`** sets one inline style. The `.px` suffix appends the unit, so we can bind a plain number.

Right-click Web Accessibility and choose **Inspect**: its `<article>` has `class="full"`. Each bar has an inline `style="width: …px"`.

Prefer class bindings: they keep the visual details in the stylesheet and give the state a name. A style binding fits when the value is genuinely computed, like this bar's width.

### Step 7: A Custom Attribute Directive

Finally, we'll highlight a course while the mouse is over it. We'll want that behavior on other kinds of elements later, so instead of wiring events in this template, we'll package it as a **directive**: a class that adds behavior to whatever element it's placed on.

Generate it:

```bash
ng generate directive highlight
```

*Generating a directive. This creates `src/app/highlight.ts`.*

```typescript
@Directive({
  selector: '[appHighlight]',
})
export class Highlight {}
```

*The generated directive: a class with a `@Directive` decorator and a selector.*

The selector `[appHighlight]` is a CSS **attribute selector**, so the directive attaches to any element carrying an `appHighlight` attribute. That's what makes this an **attribute directive**.

The element a directive is attached to is its **host**. The `host` property binds to that element, with the same syntax as a template. Replace the file's contents with:

```typescript
import { Directive, signal } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '[class.highlighted]': 'isHovered()',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)',
  },
})
export class Highlight {
  protected isHovered = signal(false);
}
```

*A directive that tracks hover state in a signal and toggles a class on its host.*

Each key in `host` is a binding on the host element, and each value is an expression evaluated against the directive. `'[class.highlighted]'` is a class binding, exactly like the one we wrote in Step 6, and `'(mouseenter)'` and `'(mouseleave)'` are event bindings that update the signal. The directive never touches the DOM itself.

Now use it. Like a pipe, a directive goes in the using component's `imports`. In `course-list.ts`:

```typescript
import { Highlight } from '../highlight';
```

```typescript
imports: [CurrencyPipe, DatePipe, TitleCasePipe, UpperCasePipe, SeatStatusPipe, Highlight],
```

*Making the directive available to the course list's template.*

Add the attribute to the `<article>` tag in `course-list.html`:

```html
<article appHighlight [class.full]="course.seatsLeft === 0">
```

*Applying the directive to every course.*

And style the class in `course-list.css`:

```css
.highlighted {
  background-color: lightyellow;
}
```

*The `highlighted` class lives in the stylesheet of the component that uses the directive.*

Save and move the mouse over the list. Each course turns light yellow while the pointer is over it, and only that course: every `<article>` gets its own `Highlight` instance with its own signal. In the Elements panel, `highlighted` appears in the hovered article's classes and disappears when the pointer leaves.

Try removing `Highlight` from the `imports` array and saving. The build still succeeds, but hovering does nothing. An unrecognized attribute is just an attribute, so a missing directive import fails silently. Put it back.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: An Initials Pipe

Write a second custom pipe, `initials`, that turns a name into its initials: "elena marsh" becomes "e.m.". Type its `transform()` signature properly, string in and string out.

Show the initials after each instructor's name, in parentheses. Then chain the pipe with another one so the initials come out as "E.M.". Does it matter whether `uppercase` goes before or after `initials` in this chain? Think of a chain where order would matter.

### Exercise 2: Color the Seats Bar

Bind `[class]` to an object on the seats bar, so it gets a `low` class when three or fewer seats remain and a `plenty` class when ten or more do. Give each class its own `background-color` in the stylesheet. Check that the static `seats-bar` class is still on every bar in the Elements panel.

### Exercise 3: A Selectable Directive

Generate a second directive, `selectable`, that toggles a `selected` class on its host each time the host is clicked. Hold the state in a signal, and declare the class binding and the click event in `host`.

Apply it to each course's `<h3>` and style `.selected` in the course list's stylesheet. Click a few titles to select and deselect them. Then move `appSelectable` from the `<h3>` to the `<article>`, so one element carries both `appHighlight` and `appSelectable`, and confirm both behaviors work together.
