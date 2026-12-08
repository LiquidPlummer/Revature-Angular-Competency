# Components and Dependency Injection

This project is a one-page course catalog built from three small components and two services. Through it we'll explore what a component is made of, a first look at responding to a click, inline and external templates, the `imports` array and the component tree, style encapsulation, dependency injection with `@Service()` and `inject()`, and where providers live.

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

Open `http://localhost:4200`. We should see a "Training Portal" header, a "Course Catalog" heading, a shaded featured panel with a **Take a seat** button, and a short list of other courses. Open the browser's dev tools (**F12**) as well; we'll use the **Console** and **Elements** panels throughout.

---

## Overview

An Angular application is a tree of **components**, and each one bundles a class holding data, a template that displays it, styles scoped to that template, and a selector that places it on the page. A template reads only its own class: `{{ }}` shows a property and `(click)` calls a method. A template can use another component only if its class lists that component in `imports`. Logic that isn't about the screen lives in **services**, and components don't create them with `new`. They ask for them with `inject()`, and Angular supplies them. That's **dependency injection**, and it has two halves: a **provider** registers how to create something, and `inject()` asks for it. `@Service()` registers a class in the root injector, so the whole app shares one instance, created the first time something asks for it. A service can also be provided by a component, which gives each instance of that component its own copy, so a service should be listed in `providers` only when a new instance is actually wanted.

---

## What a Component Is Made Of

Start with the featured panel. It's one component, `Featured`, and the CLI generated it into its own folder:

```bash
ng g c features/courses/featured
```

*Generating the component inside the `features/courses` folder.*

```
featured/
├── featured.ts        the class
├── featured.html      the template
├── featured.css       the styles
└── featured.spec.ts   the tests
```

*The four files of one component.*

The class file ties them together:

```typescript
@Component({
  imports: [],
  selector: 'app-featured',
  styleUrl: './featured.css',
  templateUrl: './featured.html',
})
export class Featured {
  // services, covered below

  protected title = 'Angular Foundations';
  protected instructor = 'Dana Reyes';
  protected startDate = 'January 11';
  protected tuition = this.pricing.discounted(1200, 10);
  protected seatsLeft = 12;
}
```

*An excerpt of `src/app/features/courses/featured/featured.ts`. The decorator names the selector, template, and stylesheet; the class holds the data.*

A **component** is these four parts together: a **class** with the data, a **template** that displays it, **styles** that present it, and a **selector**, `app-featured`, that places it on the page. The template reads the class's properties with double curly braces, which is **interpolation**:

```html
<section class="featured">
  <h2>Featured: {{ title }}</h2>
  <p>Taught by {{ instructor }}, starting {{ startDate }}.</p>
  <p>Tuition: ${{ tuition }} with the early-enrollment discount.</p>
  <p>{{ seatsLeft }} seats left</p>
  <button (click)="takeSeat()">Take a seat</button>
</section>
```

*`featured.html`. Each `{{ }}` displays a property of this component's own class.*

A template reads from its own class and nothing else. The properties are `protected`, which the template can see but code outside the class can't.

**Optional experiment:** change `instructor` to another name in `featured.ts` and save. The panel updates. Change it back.

---

## Responding to a Click

The last line of the template is a button with `(click)` on it:

```html
<button (click)="takeSeat()">Take a seat</button>
```

```typescript
protected takeSeat() {
  this.seatsLeft = this.seatsLeft - 1;
}
```

*An **event binding** in `featured.html`, and the method it calls in `featured.ts`.*

Parentheses around an event name call a method of the class whenever that event happens. The method only changes the `seatsLeft` property. It never touches the paragraph, yet the paragraph updates, because the template already says it displays `seatsLeft`. Without Angular, we'd have to find the element and set its text ourselves after every change.

**Show it working:** click **Take a seat** a few times. The count drops by one with each click.

That's as far as binding goes in this unit: `{{ }}` shows a property and `( )` calls a method. The Signals and Data Binding unit covers every kind of binding, and exactly when Angular updates the screen.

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

It was generated with `ng g c site-header --inline-template --inline-style`. Inline suits a component this small: one line of markup reads fine inside the class. Anything bigger belongs in external files like `Featured`'s, where the editor gives proper HTML and CSS support and the class isn't buried under markup.

---

## Imports and the Component Tree

The root component's template assembles the page:

```html
<app-site-header />

<main>
  <h1>Course Catalog</h1>

  <app-featured />

  <h2>Also Open for Enrollment</h2>

  <ul>
    <li>Spring Boot Essentials</li>
    <li>SQL for Developers</li>
  </ul>
</main>
```

*`src/app/app.html`. Each custom tag is another component's selector; the rest is ordinary HTML that `App` writes itself.*

Writing a selector in a template places that component there, so the page is a tree:

```
App
├── SiteHeader
└── Featured
```

*The component tree, mirroring the nesting in the templates.*

Every tag creates its own **instance** of the component class. There's one `<app-featured>` tag, so there's one `Featured` object, holding one `seatsLeft`.

**Optional experiment:** in `app.html`, copy the `<app-featured />` line so it appears twice, and save. Two identical panels appear. Click **Take a seat** in the first one only: its count drops while the second panel's stays at 12. Two tags, two separate objects, each with its own `seatsLeft`. Remove the extra line afterward.

A template can use a component only if its own component lists it in `imports`. Every component here is **standalone**: it declares its own dependencies.

```typescript
import { SiteHeader } from './site-header/site-header';
import { Featured } from './features/courses/featured/featured';

@Component({
  imports: [SiteHeader, Featured],
  selector: 'app-root',
  // …
})
export class App {}
```

*`src/app/app.ts`. The TypeScript imports make the classes available; the `imports` array lets the template use their tags.*

**Optional experiment:** remove `Featured` from the `imports` array (leave the TypeScript `import` line) and save. The terminal running `ng serve` reports `NG8001: 'app-featured' is not a known element`. The error points at the template, but the fix is in the TypeScript file. Put `Featured` back.

---

## Style Encapsulation

`src/app/app.css` contains one rule:

```css
h2 {
  color: darkred;
}
```

*The root component's stylesheet, coloring `<h2>` elements dark red.*

Yet the featured panel's heading, "Featured: Angular Foundations", is an `<h2>` and it's black. Component styles apply **only to that component's own template**. `App`'s rule colors the `<h2>` that `App` wrote ("Also Open for Enrollment") and nothing inside `Featured`. That's **view encapsulation**.

**Show it working:** in the Elements panel, expand `<app-featured>` and look at its `<h2>`. It carries an attribute like `_ngcontent-ng-c1458995696`. Elements written by `App` carry a different one. At build time Angular gives every component its own attribute and rewrites its CSS to match it: `App`'s rule effectively becomes `h2[_ngcontent-ng-c…]` with `App`'s attribute, so it can't reach another component's elements.

Global styles are different. `src/styles.css` sets the font for the whole page, and every component picks it up:

```css
body {
  font-family: system-ui, sans-serif;
  margin: 0 2rem;
}
```

*`src/styles.css`. Global styles still reach into every component; encapsulation only stops component styles from leaking out.*

---

## Dependency Injection

`Featured` shows a discounted tuition, but it doesn't calculate the discount itself. That work lives in a **service**, a class with no template:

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
export class Featured {
  private logger = inject(Logger);
  private pricing = inject(Pricing);

  // …
  protected tuition = this.pricing.discounted(1200, 10);

  constructor() {
    this.logger.log('Featured created');
  }
}
```

*`Featured` receiving both services instead of creating them with `new`.*

This is **dependency injection**: the component declares *what* it needs, and Angular decides *how* to supply it. `Featured` never writes `new Pricing()`, and it doesn't know `Pricing` needs a `Logger`. `inject()` sits in field initializers because it only works while Angular is constructing the object; calling it later from an ordinary method throws `NG0203`.

**Show it working:** reload the page and read the Console:

```
Logger created
[app] Discounted 1200 by 10% to 1080
[app] Featured created
```

*The console output, in the order Angular created and used the services.*

Three things to notice:

- **"Logger created" appears once**, even though two classes inject `Logger`: `Featured` and `Pricing`. Both received the same instance.
- **It appears first.** `Featured`'s first field asks for a `Logger`, so Angular creates one at that moment, not at startup.
- **The chain resolved itself.** Asking for `Pricing` made Angular check what `Pricing` needs. A `Logger` already existed, so Angular handed over that one.

**Optional experiment:** in `pricing.ts`, delete the `@Service()` line and save. Most of the page disappears (rendering stops when `Featured` can't get its `Pricing`), and the Console shows ``NG0201: No provider found for `Pricing` ``. Without the decorator, Angular has no provider for the class, so nothing tells it how to create one. Put `@Service()` back.

**Optional experiment:** in `pricing.ts`, add a constructor parameter, `constructor(private logger2: Logger) {}`, and save. The build fails with `NG2028: @Service class cannot use constructor dependency injection`. A `@Service()` class receives its dependencies only through `inject()`. Remove the constructor.

---

## Providers: Where Services Come From

Dependency injection has two halves. `Featured` does the **injecting**: it calls `inject(Pricing)`. Something has to have done the **providing** first: registering, with an **injector**, how to create a `Pricing`. That registration is a **provider**, and every `inject()` call needs one somewhere. The `NG0201` experiment above removed it.

`@Service()` is one place a provider can live: the class registers itself with the **root injector**, the injector `bootstrapApplication()` creates for the whole app. There are two others.

```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};
```

*`src/app/app.config.ts`, exactly as the CLI generated it.*

The `providers` array in `app.config.ts` is the root injector's registration list, the same injector `Logger` and `Pricing` live in. Our services don't appear here because `@Service()` registers them itself, and Angular registers its own services, such as `Router`, the same way. What this array holds is **configuration** only the app can supply: `provideRouter(routes)` gives the router this app's route list, and the HttpClient unit adds `provideHttpClient()` to configure `HttpClient`.

A component can also have a `providers` array in its `@Component` decorator. A service listed there is created once per instance of that component, shared with the component's children, and destroyed with it, while a `@Service()` class with no such entry is shared app-wide. When a component asks for a service, Angular looks in the component's own providers first, then each parent's, then the root, and uses the first one it finds. Nothing in this project needs that, and it's worth knowing why: listing `Logger` in `Featured`'s `providers` "to make sure it's available" would quietly give `Featured` a second `Logger`. List a service in `providers` only when a new instance is actually wanted.

---

## Key Takeaways

- A component is a class, a template, styles, and a selector. Its template displays the class's properties with `{{ }}` and calls its methods with `(click)`.
- Tiny components can keep their template and styles inline; everything else uses external files.
- A template can use only the components its class lists in `imports`, and every tag creates its own instance in the component tree.
- Component styles are scoped by a generated attribute, so they never leak out; global styles still reach in.
- `@Service()` classes are singletons created on first use. Classes receive them through `inject()` in a field initializer or constructor, and Angular resolves each service's own dependencies.
- A provider registers how to create a dependency; `inject()` asks for it. Providers live in `@Service()`, in `app.config.ts`, or in a component's `providers`, where each component instance gets its own copy.
