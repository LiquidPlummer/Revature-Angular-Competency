# Reading Questions: Components and Dependency Injection

## 001 - Components

1. A component's template can only use the components its class lists in `imports`. What does a project gain from requiring every component to declare this itself?
2. Using a child component requires both a TypeScript `import` statement and an entry in the `imports` array. What does each one accomplish?
3. When the same component's tag appears twice on a page, how many instances of its class exist, and what does that mean for their data?
4. CSS is global by default. How does Angular keep a rule in one component's stylesheet from affecting elements in other components?
5. Encapsulation stops component styles from leaking out, but global styles still reach into every component. Why is that combination useful?
6. When does it make sense to write a component's template and styles inline, and why do larger components keep them in separate files?
7. What signals that part of a template should become its own component, and when is extracting one a mistake?
8. Clicking a button bound with `(click)` runs a method that changes a plain property, and the paragraph displaying that property updates, even though the method never touched the paragraph. Why?

## 002 - Dependency Injection

1. What problems arise when a class creates its own dependencies with `new`, and how does dependency injection solve them?
2. Every class that injects a `@Service()` class receives the same instance. Why does sharing one instance matter?
3. Why is it useful that a `@Service()` class is created the first time something asks for it, rather than when the application starts?
4. Why can `inject()` only be called while an object is being constructed?
5. A component injects a service that itself injects a second service. What does Angular do to supply the component's dependency?

## 003 - Providers and the Injector Hierarchy

1. Dependency injection has two halves, providing and injecting. What does each half do, and which one is missing when Angular reports `NG0201: No provider found`?
2. Our own `@Service()` classes never appear in the `providers` array in `app.config.ts`, but framework features such as the router do. Why the difference?
3. When a component calls `inject()`, how does Angular decide which instance of a service it receives?
4. When is providing a service at the component level the right choice instead of using the app-wide instance?
5. Adding a service to a component's `providers` "to make sure it's available" builds and runs without errors. What goes wrong?
