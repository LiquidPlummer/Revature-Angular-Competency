# TypeScript for Angular

Angular is written in **TypeScript**, and so are Angular applications. TypeScript is JavaScript plus a static type system: every valid JavaScript file is valid TypeScript, and the added syntax describes what shape our data has. That description is checked at compile time and then erased — the browser receives plain JavaScript with no types in it at all.

We don't need to master TypeScript before writing Angular. We do need a working command of the handful of features Angular leans on constantly, which is what these notes cover.

---

## Why Angular Chose TypeScript

Two reasons, and both show up daily.

The first is **catching mistakes before they run**. A typo in a property name, a function called with the wrong arguments, a value that might be `undefined` — TypeScript reports these while we type, rather than as a blank screen in the browser.

The second is **tooling**. Because the editor knows the type of every value, it can offer accurate autocomplete, safe renames across files, and reliable jump-to-definition. In a large codebase this is the difference between confidently changing code and hoping.

Angular goes further than most frameworks: it type-checks our **templates** too. A template that calls a method that doesn't exist, or binds a `string` where a `number` is expected, is a build error.

---

## Classes

Angular components, services, directives, and pipes are all **classes**. Every one we write follows the same basic shape.

```typescript
export class Product {
  name: string;
  price: number;

  constructor(name: string, price: number) {
    this.name = name;
    this.price = price;
  }

  discounted(percent: number): number {
    return this.price * (1 - percent / 100);
  }
}
```

*A class with typed properties, a constructor that initializes them, and a method — the same structure Angular components use.*

Properties are declared with their types before the constructor. Methods declare parameter types and a return type. `this` refers to the instance, exactly as in JavaScript.

### Constructor Parameter Properties

TypeScript offers a shorthand that removes the repetition above. Putting an access modifier on a constructor parameter declares *and* assigns the property in one step:

```typescript
export class Product {
  constructor(
    public name: string,
    public price: number
  ) {}
}
```

*The same class as before — `public` on a constructor parameter declares the property and assigns it automatically.*

This shorthand appears constantly in Angular code, particularly in older components that receive services through the constructor. It's worth being able to read at a glance.

### Access Modifiers

| Modifier | Meaning |
|---|---|
| `public` | Accessible anywhere. The default when nothing is written. |
| `private` | Accessible only inside this class. |
| `protected` | Accessible inside this class and classes that extend it. |
| `readonly` | Assignable once, in the declaration or constructor, then fixed. |

There's an Angular-specific wrinkle worth knowing. A component's template can read `public` and `protected` members, but not `private` ones. So a property used only by the template should be `protected` at minimum — and marking genuinely internal helpers `private` documents that the template doesn't touch them.

```typescript
export class Cart {
  protected items: string[] = [];      // template can read this
  private taxRate = 0.08;              // template cannot
  readonly currency = 'USD';           // set once, never reassigned
}
```

*Access modifiers on component properties — `protected` and `public` members are visible to the template, `private` members are not.*

---

## Interfaces and Type Aliases

Most of the data an Angular app handles comes from an API as JSON. Describing that shape is one of the highest-value things we do, because it turns a bag of unknown properties into something the compiler and the editor understand.

An **interface** names a shape:

```typescript
export interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
  description?: string;    // optional — may be absent
}
```

*An interface describing the shape of a product object — the `?` marks `description` as optional.*

Nothing is created at runtime. An interface is a compile-time description, erased from the output entirely. Any object with these properties satisfies it — we never write `implements Product` on plain data.

```typescript
const laptop: Product = {
  id: 1,
  name: 'Laptop',
  price: 999.99,
  inStock: true
};
```

*A plain object annotated with the interface — the compiler verifies every required property is present and correctly typed.*

Now `laptop.nmae` is an error rather than `undefined` at runtime, and the editor autocompletes the real property names.

### Type Aliases

A **type alias** names any type, not just an object shape:

```typescript
export type Status = 'pending' | 'shipped' | 'delivered';
export type ProductId = number;
export type Callback = (value: string) => void;
```

*Type aliases naming a union of allowed strings, a numeric identifier, and a function signature.*

The first is a **union type**, and it's especially useful. A variable of type `Status` can hold only those three strings — anything else is a compile error, and the editor autocompletes the valid options.

### Which to Use

For object shapes, either works; teams usually pick one and stay consistent. Interfaces can be extended and merged, which suits data models. Type aliases handle unions, function types, and primitives, which interfaces can't. A reasonable default: interfaces for object shapes, type aliases for everything else.

---

## Decorators

A **decorator** is a function that attaches metadata to a class, and it's the single most visible piece of TypeScript in Angular code. Written with an `@` prefix directly above what it decorates:

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList {
  title = 'Our Products';
}
```

*The `@Component` decorator marking a class as an Angular component and supplying its selector, template, and stylesheet.*

Read it as a label. The class `ProductList` on its own is an ordinary TypeScript class — Angular has no reason to care about it. `@Component` is what says: *this is a component, its tag is `app-product-list`, its template is this file*. Angular reads that metadata at build time and generates the code that renders it.

The decorators we'll meet most:

| Decorator | Applies to | Says |
|---|---|---|
| `@Component` | class | This is a component, with this template and selector |
| `@Injectable` | class | This can be provided through dependency injection |
| `@Directive` | class | This adds behavior to an existing element |
| `@Pipe` | class | This transforms a value inside a template |
| `@Input` | property | A parent component can set this |
| `@Output` | property | This emits events to a parent |

The important idea: decorators are configuration, not behavior. `@Component` doesn't *do* anything when the class is defined — it records information Angular reads later.

Newer Angular replaces some of these with functions instead. `@Input()` has a signal-based counterpart `input()`, and `@Output()` has `output()`. We'll cover both forms when we get to component communication; decorators remain fully supported.

---

## Generics

A **generic** is a type with a blank to fill in. `Array<string>` is an array whose elements are strings; `Array<number>` is the same structure with a different element type. The angle brackets pass a type the way parentheses pass a value.

We mostly *consume* generics in Angular rather than write them, and one place dominates:

```typescript
this.http.get<Product[]>('/api/products').subscribe(products => {
  console.log(products[0].name);    // typed — the editor knows the shape
});
```

*Calling `get<T>()` with a type parameter tells the compiler what shape the response has, so the result is fully typed downstream.*

Without the `<Product[]>`, the response is typed `Object` and every property access is unchecked. With it, `products` is a `Product[]` throughout — autocomplete works, and a misspelled property is an error.

`HttpClient` can't know what an endpoint returns; only we do. The type parameter is how we tell it. This is a promise, not a proof: TypeScript trusts us, and if the API returns something else, the compiler won't catch it. Validating responses at runtime is a separate concern.

Other generics we'll encounter: `Observable<T>`, `signal<T>()`, `EventEmitter<T>`, and `Promise<T>`. All read the same way — a container, plus what it contains.

---

## Strict Mode

New Angular projects enable TypeScript's **strict mode** by default, in `tsconfig.json`. It's a bundle of compiler checks, and two of them account for most of what we'll run into.

### Strict Null Checks

Without strict mode, every type silently includes `null` and `undefined`. With it, they're separate:

```typescript
let name: string = null;        // Error under strict mode
let name: string | null = null; // Fine — the type says null is possible
```

*Under strict null checks, a type must explicitly permit `null` before `null` can be assigned to it.*

The practical consequence is that the compiler forces us to handle absence:

```typescript
function greet(user: User | null) {
  console.log(user.name);           // Error: user is possibly null

  if (user) {
    console.log(user.name);         // Fine — narrowed to User inside the guard
  }

  console.log(user?.name);          // Fine — optional chaining, undefined if null
}
```

*Strict null checks require a guard or optional chaining before accessing a property on a possibly-null value.*

This one check prevents a large share of the "cannot read property of undefined" errors that plague JavaScript.

### Definite Assignment

Strict mode also requires that properties be initialized:

```typescript
export class ProductList {
  products: Product[];              // Error: not definitely assigned

  products2: Product[] = [];        // Fine — initialized
  products3?: Product[];            // Fine — optional, may be undefined
  products4!: Product[];            // Fine — we assert it will be assigned
}
```

*Four ways of handling property initialization under strict mode — initialize it, mark it optional, or assert that something else will assign it.*

The `!` is the **definite assignment assertion**: a promise to the compiler that this gets assigned before use, even though the compiler can't see where. It's occasionally necessary and frequently abused. If we find ourselves reaching for `!` often, the type is usually wrong — an initial value or an optional type is almost always the better answer.

### Living With Strict Mode

Strict mode can feel like an obstacle at first, and the temptation to disable it is real. Resist it. Every error it raises is a case our code would otherwise have handled badly at runtime, and it's far cheaper to answer the question now than to debug it later.

If a type genuinely resists description, `unknown` is the honest escape hatch — it forces a check before use. `any` turns checking off entirely, and should be rare enough to be worth a comment when it appears.

---

## Key Takeaways

- TypeScript is JavaScript plus compile-time types. The types are erased before the browser sees the code.
- Angular components, services, directives, and pipes are all classes; constructor parameter properties (`constructor(public x: string)`) are a shorthand we'll read constantly.
- A component's template can read `public` and `protected` members but not `private` ones.
- Interfaces describe object shapes — usually API responses. They vanish at compile time and cost nothing at runtime.
- Type aliases name unions, function types, and primitives, which interfaces can't express.
- Decorators like `@Component` attach metadata that Angular reads at build time. They configure; they don't execute.
- Generics fill in a blank in a type. `http.get<Product[]>()` is how we tell Angular the shape of a response, since it can't know.
- Strict mode is on by default. Strict null checks and definite assignment are the two we meet most, and both are worth keeping.
