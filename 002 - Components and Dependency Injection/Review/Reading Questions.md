# Reading Questions: Components and Dependency Injection

## 001 - Components

1. A component's template can only use the components its class lists in `imports`. What does a project gain from requiring every component to declare this itself?
2. Using a child component requires both a TypeScript `import` statement and an entry in the `imports` array. What does each one accomplish?
3. When the same component's tag appears twice on a page, how many instances of its class exist, and what does that mean for their data?
4. CSS is global by default. How does Angular keep a rule in one component's stylesheet from affecting elements in other components?
5. Encapsulation stops component styles from leaking out, but global styles still reach into every component. Why is that combination useful?
6. When does it make sense to write a component's template and styles inline, and why do larger components keep them in separate files?
7. What signals that part of a template should become its own component, and when is extracting one a mistake?

## 002 - Content Projection

1. What does content projection let a component do that building all its markup in its own template can't?
2. Why is content projected into a component styled by the parent that wrote it, rather than by the component that displays it?
3. How do we decide whether a component should project content or build its markup itself?

## 003 - Dependency Injection

1. What problems arise when a class creates its own dependencies with `new`, and how does dependency injection solve them?
2. Every class that injects a `@Service()` class receives the same instance. Why does sharing one instance matter?
3. Why is it useful that a `@Service()` class is created the first time something asks for it, rather than when the application starts?
4. Why can `inject()` only be called while an object is being constructed?
5. A component injects a service that itself injects a second service. What does Angular do to supply the component's dependency?
6. Our own `@Service()` classes never appear in the `providers` array in `app.config.ts`, but framework features such as the router do. Why the difference?
