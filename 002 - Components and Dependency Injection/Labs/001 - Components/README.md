# Components

Angular apps are trees of **components**. In this lab we'll build a small course-listing page out of three of them: the root `App` component plus two children nested inside it. Along the way we'll cover `ng generate component`, the metadata on a component's `@Component` decorator (`selector`, `templateUrl`, `styleUrl`, `imports`), nesting components by their **selector**, displaying class properties with **interpolation** (`{{ }}`), and component-scoped styles.

Nothing on the page is interactive yet. Everything we display is static text driven by properties on our component classes.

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

The project is a fresh `ng new` application with the root component's placeholder content replaced. Running it shows one heading: **Riverbend Community College**.

Four files are worth a quick look before we start:

- `src/main.ts` calls `bootstrapApplication(App, appConfig)`, which starts the app with `App` as the root of the component tree.
- `src/index.html` is the only real HTML page. Its body contains `<app-root></app-root>`, the element Angular renders `App` into.
- `src/app/app.ts` is the `App` component class. It's empty.
- `src/app/app.html` is `App`'s template: a heading and a comment marking where our components will go.

The link between `index.html` and `app.ts` is the same link we'll use for every component we build. In `app.ts`, the decorator says:

```ts
selector: 'app-root',
```

*The root component's selector, which matches the `<app-root>` element in `index.html`.*

That selector is what makes `<app-root>` render our component. Every component we generate gets its own selector, and the selector is how we place it on the page.

Our job is everything else: a class property shown with interpolation, two generated child components nested in `App`, and a scoped style.

## Guided Walkthrough

### Step 1: Render a Class Property with Interpolation

A component is a TypeScript class plus a template. Any property on the class can be displayed in the template with double curly braces.

In `src/app/app.ts`, we'll add a property to the `App` class:

```ts
export class App {
  collegeName = 'Riverbend Community College';
}
```

*A class property holding the college's name.*

Then in `src/app/app.html`, we'll replace the hardcoded heading text with the property:

```html
<h1>{{ collegeName }}</h1>
```

*Interpolation: the heading now displays whatever `collegeName` holds.*

Save. The page looks identical, but the text now comes from the class instead of the template. That's the idea of interpolation: the template is a *view* of the class's data.

To see the connection, change `collegeName` in `app.ts` to another name and save. The heading updates. Change it back.

### Step 2: Generate Our First Child Component

We'll build a header section as its own component. In a second terminal in this folder (leave `ng serve` running), we'll run:

```bash
ng generate component course-header
```

*Generating a component; `ng g c course-header` is the short form.*

The CLI creates a folder with three files:

```
src/app/course-header/
├── course-header.ts     the class and its @Component decorator
├── course-header.html   the template
└── course-header.css    styles for this component only
```

*The files of the new component.*

Open `src/app/course-header/course-header.ts`. The CLI filled in the decorator:

```ts
@Component({
  imports: [],
  selector: 'app-course-header',
  styleUrl: './course-header.css',
  templateUrl: './course-header.html',
})
export class CourseHeader {}
```

*The generated component. These four metadata fields appear on nearly every component we'll write.*

- **`imports`** lists the other components this component's template is allowed to use. It's empty for now; we'll come back to it in Step 4.
- **`selector`** is the tag name we'll use to place this component. The CLI added the `app-` prefix configured in `angular.json`.
- **`styleUrl`** points at the `.css` file. Styles in it apply *only* to this component.
- **`templateUrl`** points at the `.html` file. A template can also be written inline with `template:`, but we'll keep ours in their own files.

### Step 3: Give the Header Some Content

We'll put two properties on the class in `src/app/course-header/course-header.ts`:

```ts
export class CourseHeader {
  department = 'Department of Computer Science';
  term = 'Spring 2026';
}
```

*The header's data.*

Then replace everything in `src/app/course-header/course-header.html` with:

```html
<h2>{{ department }}</h2>
<p>Course listings for {{ term }}</p>
```

*The header's template, displaying both properties.*

Save. Nothing new shows up in the browser, and that's expected. We've *defined* a component, but we haven't *placed* it anywhere yet.

### Step 4: Nest the Header Inside `App`

Placing a child component takes two edits, and forgetting either one is the most common mistake at this stage.

First, `App` has to be allowed to use the component. In `src/app/app.ts`, we'll import the class and list it in the `imports` array:

```ts
import { Component } from '@angular/core';
import { CourseHeader } from './course-header/course-header';

@Component({
  imports: [CourseHeader],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  collegeName = 'Riverbend Community College';
}
```

*`App` importing `CourseHeader`: the TypeScript `import` brings in the class, and the `imports` array lets the template use it.*

Second, we'll use the selector in `App`'s template. In `src/app/app.html`, replace the comment with the tag:

```html
<h1>{{ collegeName }}</h1>

<app-course-header />
```

*Placing the header component under the heading by its selector.*

Save. Under the college name we should now see **Department of Computer Science** as a second-level heading and **Course listings for Spring 2026** below it. `<app-course-header />` is a self-closing tag; `<app-course-header></app-course-header>` means exactly the same thing, and both styles are common.

If the terminal shows `NG8001: 'app-course-header' is not a known element` instead, the `imports` array is missing `CourseHeader`.

### Step 5: Add a Second Child Component

Same pattern once more, so it sticks. We'll generate it:

```bash
ng generate component course-summary
```

*Generating the second child component.*

Give the class three properties in `src/app/course-summary/course-summary.ts`:

```ts
export class CourseSummary {
  courseCount = 14;
  seatsPerCourse = 25;
  advisor = 'Dr. Elena Marsh';
}
```

*The summary's data.*

And in `src/app/course-summary/course-summary.html`:

```html
<h3>At a glance</h3>
<p>{{ courseCount }} courses offered this term.</p>
<p>Total seats available: {{ courseCount * seatsPerCourse }}</p>
<p>Questions? Contact {{ advisor }}.</p>
```

*The summary's template. The third line calculates a value inside the braces.*

Notice the third line: `{{ }}` isn't limited to property names. It evaluates an *expression*, so arithmetic works.

Now we'll nest it. In `src/app/app.ts`, add the import and extend the `imports` array:

```ts
import { CourseSummary } from './course-summary/course-summary';
```

```ts
imports: [CourseHeader, CourseSummary],
```

*Making `CourseSummary` available to `App`'s template.*

And in `src/app/app.html`, add the tag below the header:

```html
<app-course-summary />
```

*Placing the summary component.*

Save. The page should now show, top to bottom:

- **Riverbend Community College**
- **Department of Computer Science**
- **Course listings for Spring 2026**
- **At a glance**
- **14 courses offered this term.**
- **Total seats available: 350.** If we see `14 * 25` as literal text instead, the expression isn't inside `{{ }}`.
- **Questions? Contact Dr. Elena Marsh.**

The component tree looks like this:

```
App
├── CourseHeader
└── CourseSummary
```

*The component tree we've built.*

In the browser's dev tools (**F12**), the **Elements** panel still shows `<app-course-header>` and `<app-course-summary>` elements wrapping the content they rendered. That's a reliable way to confirm a component is on the page.

### Step 6: Style One Component Without Affecting the Others

Both child components contain `<p>` elements. We'll style the header's paragraph without touching the summary's. In `src/app/course-header/course-header.css`, add:

```css
p {
  color: gray;
  font-style: italic;
}
```

*A rule that, in a global stylesheet, would affect every paragraph on the page.*

Save. **Course listings for Spring 2026** turns gray and italic, but the three paragraphs in the summary don't change. A component's styles apply only to that component's own template; they can't leak out and affect other components.

To see how, inspect the header's `<p>` in the Elements panel. It carries an extra attribute like `_ngcontent-ng-c1234567890`, and the summary's paragraphs carry a different one. Angular gives each component its own attribute and rewrites the component's CSS to match only elements that have it.

## Optional Exercises

These exercises are optional extra practice, for when we finish early or want more. They use the same ideas as the walkthrough, without step-by-step instructions.

### Exercise 1: An Instructor Spotlight

Build a new section of the page: a spotlight on one instructor.

1. Generate a component called `instructor-spotlight`.
2. Give its class at least four properties: the instructor's name, their office number, the number of years they've taught, and the year they were hired.
3. Write its template so it displays all four, and include at least one `{{ }}` expression that calculates something rather than just printing a property, such as the current year worked out from the hire year and the years taught.
4. Give it a style or two of its own in its `.css` file.
5. Nest it in `App` so it appears below the summary.

When it works, the spotlight appears below the summary, the calculated value shows as a number rather than the expression's text, and its styles don't change anything outside the spotlight.

### Exercise 2: Nest a Component Inside a Component

So far every child is nested directly in `App`, but any component can host another. Move `<app-course-summary />` out of `App`'s template and into `CourseHeader`'s template, so the tree becomes:

```
App
├── CourseHeader
│   └── CourseSummary
└── InstructorSpotlight
```

*The target component tree.*

More than the tag has to move. Think about which component now needs `CourseSummary` in its `imports` array, and which one no longer does.

When it works, the page still compiles, and in the Elements panel the `<app-course-summary>` element sits inside `<app-course-header>` rather than beside it. Check the summary's paragraphs: are they gray and italic now that the summary is inside the header? The header's style rule doesn't reach them, because they still belong to the summary's template.

### Exercise 3: Change a Selector

Selectors are names we choose. In `course-summary.ts`, change the selector from `app-course-summary` to `app-term-overview`, then fix whatever breaks.

The tag in the template and the `selector` in the decorator are two halves of the same connection; change one and the other has to follow. When it works, the page looks exactly as it did before the rename.
