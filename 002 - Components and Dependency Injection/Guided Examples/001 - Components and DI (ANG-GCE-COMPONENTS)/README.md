# ANG-GCE-COMPONENTS: Components and Dependency Injection

This project is a one-page course catalog built from four small components and two services. Through it we'll explore what a component is made of, inline and external templates, the `imports` array and the component tree, style encapsulation, content projection with `<ng-content>`, and dependency injection with `@Service()` and `inject()`.

---

## Running the Project

| Tool | Version |
|---|---|
| Angular CLI | 22.3 |
| Angular | 22.3 |
| Node.js | 22.22.3 or later 22.x, 24.15 or later 24.x, or 26+ |
| npm | Installed with Node.js |
| TypeScript | 6.0 (installed with the project) |

*Versions this project was built and tested with. Supported Node.js versions for each Angular release are listed at `angular.dev/reference/versions`.*

From this folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open `http://localhost:4200`. We should see a "Training Portal" header, a "Course Catalog" heading, a shaded featured-course panel, and two bordered course cards. Open the browser's dev tools (**F12**) as well; we'll use the **Console** and **Elements** panels throughout.

---

## What a Component Is Made Of

Start with the featured-course panel. It's one component, `FeaturedCourse`, and the CLI generated it into its own folder:

```bash
ng g c features/courses/featured-course
```

*Generating the component inside the `features/courses` folder.*

```
featured-course/
├── featured-course.ts        the class
├── featured-course.html      the template
├── featured-course.css       the styles
└── featured-course.spec.ts   the tests
```

*The four files of one component.*

The class file ties them together:

```typescript
@Component({
  imports: [],
  selector: 'app-featured-course',
  styleUrl: './featured-course.css',
  templateUrl: './featured-course.html',
})
export class FeaturedCourse {
  // services, covered below

  protected title = 'Angular Foundations';
  protected instructor = 'Dana Reyes';
  protected startDate = 'January 11';
  protected tuition = this.pricing.discounted(1200, 10);
}
```

*An excerpt of `src/app/features/courses/featured-course/featured-course.ts`. The decorator names the selector, template, and stylesheet; the class holds the data.*

A **component** is these four parts together: a **class** with the data, a **template** that displays it, **styles** that present it, and a **selector**, `app-featured-course`, that places it on the page. The template reads the class's properties with double curly braces, which is **interpolation**:

```html
<section class="featured">
  <h2>Featured: {{ title }}</h2>
  <p>Taught by {{ instructor }}, starting {{ startDate }}.</p>
  <p>Tuition: ${{ tuition }} with the early-enrollment discount.</p>
</section>
```

*`featured-course.html`. Each `{{ }}` displays a property of this component's own class.*

A template reads from its own class and nothing else. The properties are `protected`, which the template can see but code outside the class can't.

**Optional experiment:** change `instructor` to another name in `featured-course.ts` and save. The panel updates. Change it back.

---

## Inline vs. External Templates

Now look at the "Training Portal" header, `src/app/site-header/site-header.ts`. It has no `.html` or `.css` file:

```typescript
@Component({
  imports: [],
  selector: 'app-site-header',
  styles: `
    .site-header {
      padding: 1rem 0;
      border-bottom: 1px solid #ccc;
      font-weight: bold;
    }
  `,
  template: `<header class="site-header">Training Portal</header>`,
})
export class SiteHeader {}
```

*An inline component. `template` and `styles` hold the markup and CSS as strings, replacing `templateUrl` and `styleUrl`.*

It was generated with `ng g c site-header --inline-template --inline-style`. Inline suits a component this small: one line of markup reads fine inside the class. Anything bigger belongs in external files like `FeaturedCourse`'s, where the editor gives proper HTML and CSS support and the class isn't buried under markup.

---

## Imports and the Component Tree

The root component's template assembles the page:

```html
<app-site-header />

<main>
  <h1>Course Catalog</h1>

  <app-featured-course />

  <h2>Open for Enrollment</h2>

  <app-card> … </app-card>
  <app-card> … </app-card>
</main>
```

*`src/app/app.html`, shortened. Each custom tag is another component's selector.*

Writing a selector in a template places that component there, so the page is a tree:

```
App
├── SiteHeader
├── FeaturedCourse
├── Card
└── Card
```

*The component tree, mirroring the nesting in the templates.*

Each `<app-card>` tag creates its own `Card` instance, so there are two separate `Card` objects on this page.

A template can use a component only if its own component lists it in `imports`. Every component here is **standalone**: it declares its own dependencies.

```typescript
import { SiteHeader } from './site-header/site-header';
import { FeaturedCourse } from './features/courses/featured-course/featured-course';
import { Card } from './shared/card/card';

@Component({
  imports: [SiteHeader, FeaturedCourse, Card],
  selector: 'app-root',
  // …
})
export class App {}
```

*`src/app/app.ts`. The TypeScript imports make the classes available; the `imports` array lets the template use their tags.*

**Optional experiment:** remove `Card` from the `imports` array (leave the TypeScript `import` line) and save. The terminal running `ng serve` reports `NG8001: 'app-card' is not a known element`. The error points at the template, but the fix is in the TypeScript file. Put `Card` back.

---

## Style Encapsulation

`src/app/app.css` contains one rule:

```css
h2 {
  color: darkred;
}
```

*The root component's stylesheet, coloring `<h2>` elements dark red.*

Yet the featured panel's heading, "Featured: Angular Foundations", is an `<h2>` and it's black. Component styles apply **only to that component's own template**. `App`'s rule colors the `<h2>`s that `App` wrote ("Open for Enrollment") and nothing inside `FeaturedCourse`. That's **view encapsulation**.

**Show it working:** in the Elements panel, expand `<app-featured-course>` and look at its `<h2>`. It carries an attribute like `_ngcontent-ng-c1458995696`. Elements written by `App` carry a different one. At build time Angular gives every component its own attribute and rewrites its CSS to match it: `App`'s rule effectively becomes `h2[_ngcontent-ng-c…]` with `App`'s attribute, so it can't reach another component's elements.

Global styles are different. `src/styles.css` sets the font for the whole page, and every component picks it up:

```css
body {
  font-family: system-ui, sans-serif;
  margin: 0 2rem;
}
```

*`src/styles.css`. Global styles still reach into every component; encapsulation only stops component styles from leaking out.*

---

## Content Projection

The two course cards are one component, `Card`, used twice with different content. Without content projection, a component can only show what its own template contains. `Card` instead provides the *frame* and lets the parent supply what goes inside:

```html
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
  <footer><ng-content select="[card-actions]" /></footer>
</div>
```

*`src/app/shared/card/card.html`. Each `<ng-content>` marks a slot; `select` names which content goes where.*

The root template fills the slots by writing markup between the `<app-card>` tags:

```html
<app-card>
  <h2 card-title>Spring Boot Essentials</h2>
  <p>Build REST APIs with Spring Boot, Spring Data, and an embedded web server.</p>
  <button card-actions>Enroll</button>
</app-card>
```

*Projected content. The `card-title` and `card-actions` attributes route elements to the matching slots; the paragraph matches no `select`, so it goes to the unnamed slot.*

**Show it working:** in the Elements panel, expand an `<app-card>`. The `<h2>` sits inside the card's `<header>`, the paragraph inside `card-body`, and the button inside `<footer>`, exactly where the slots are.

This is the difference between the two ways of filling a component. `FeaturedCourse` **builds its markup in the child**: it always shows a title, instructor, and tuition the same way. `Card` **projects content**: it's a container, and each use decides what goes inside. When two uses of a component need different *elements* inside it, projection is the tool.

### Projected Content Keeps the Parent's Styles

`card.css` has its own rule for headings:

```css
h2 {
  color: navy;
}
```

*Part of `src/app/shared/card/card.css`.*

But the card titles are dark red, not navy. The `<h2>` elements were written in `App`'s template, so they carry `App`'s encapsulation attribute (check the Elements panel), and `App`'s stylesheet styles them. The card's `h2` rule would only apply to an `<h2>` the card's own template wrote. Projected content is styled by the component that wrote it, not the one displaying it.

---

## Dependency Injection

`FeaturedCourse` shows a discounted tuition, but it doesn't calculate the discount itself. That work lives in a **service**, a class with no template:

```typescript
@Service()
export class Pricing {
  private logger = inject(Logger);

  discounted(amount: number, percent: number): number {
    const result = amount * (1 - percent / 100);
    this.logger.log(`Discounted ${amount} by ${percent}% to ${result}`);
    return result;
  }
}
```

*`src/app/features/courses/pricing.ts`. A stateless service that calculates a discount and logs it.*

```typescript
@Service()
export class Logger {
  constructor() {
    console.log('Logger created');
  }

  log(message: string) {
    console.log(`[app] ${message}`);
  }
}
```

*`src/app/core/logger.ts`. The constructor announces each time Angular creates a `Logger`.*

Both were generated with `ng g s`, which produces a class marked **`@Service()`**. That decorator means Angular may create the class, creates only **one** instance for the whole application (a **singleton**), and creates it the first time something asks for it.

The component asks for what it needs with **`inject()`**:

```typescript
export class FeaturedCourse {
  private logger = inject(Logger);
  private pricing = inject(Pricing);

  // …
  protected tuition = this.pricing.discounted(1200, 10);

  constructor() {
    this.logger.log('FeaturedCourse created');
  }
}
```

*`FeaturedCourse` receiving both services instead of creating them with `new`.*

This is **dependency injection**: the component declares *what* it needs, and Angular decides *how* to supply it. `FeaturedCourse` never writes `new Pricing()`, and it doesn't know `Pricing` needs a `Logger`. `inject()` sits in field initializers because it only works while Angular is constructing the object; calling it later from an ordinary method throws `NG0203`.

**Show it working:** reload the page and read the Console:

```
Logger created
[app] Discounted 1200 by 10% to 1080
[app] FeaturedCourse created
```

*The console output, in the order Angular created and used the services.*

Three things to notice:

- **"Logger created" appears once**, even though two classes inject `Logger`: `FeaturedCourse` and `Pricing`. Both received the same instance.
- **It appears first.** `FeaturedCourse`'s first field asks for a `Logger`, so Angular creates one at that moment, not at startup.
- **The chain resolved itself.** Asking for `Pricing` made Angular check what `Pricing` needs. A `Logger` already existed, so Angular handed over that one.

**Optional experiment:** in `pricing.ts`, delete the `@Service()` line and save. Most of the page disappears (rendering stops when `FeaturedCourse` can't get its `Pricing`), and the Console shows ``NG0201: No provider found for `Pricing` ``. Without the decorator, Angular has no provider for the class, so nothing tells it how to create one. Put `@Service()` back.

**Optional experiment:** in `pricing.ts`, add a constructor parameter, `constructor(private logger2: Logger) {}`, and save. The build fails with `NG2028: @Service class cannot use constructor dependency injection`. A `@Service()` class receives its dependencies only through `inject()`. Remove the constructor.

---

## `app.config.ts`, Revisited

```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};
```

*`src/app/app.config.ts`, exactly as the CLI generated it.*

With dependency injection in view, this array reads differently. It lists **providers** for the application's **root injector**, the same injector `Logger` and `Pricing` live in. Our services don't appear here because `@Service()` registers them itself, and Angular registers its own services, such as `Router`, the same way. What this array holds is **configuration** only the app can supply: `provideRouter(routes)` gives the router this app's route list, and the HttpClient unit adds `provideHttpClient()` to configure `HttpClient`.

---

## Key Takeaways

- A component is a class, a template, styles, and a selector. Its template displays the class's properties with `{{ }}`.
- Tiny components can keep their template and styles inline; everything else uses external files.
- A template can use only the components its class lists in `imports`, and every tag creates its own instance in the component tree.
- Component styles are scoped by a generated attribute, so they never leak out; global styles still reach in.
- `<ng-content>` projects the parent's markup into a child, with `select` for named slots. Projected content keeps the parent's styles.
- `@Service()` classes are singletons created on first use. Classes receive them through `inject()` in a field initializer or constructor, and Angular resolves each service's own dependencies.
- `app.config.ts` registers framework providers in the same root injector our services use.
