# Reading Questions: Component Communication and Services

## 001 - Inputs, Outputs and Models

1. What does "data flows down, events flow up" guarantee about who owns a piece of data, and why does that make a wrong value easier to track down?
2. Why is a child component that only receives inputs and emits outputs easier to reuse than one that knows about its parent?
3. Why is `input.required()` better than giving an input a default for data the component can't work without?
4. Why should an output be named for what happened, such as `enrollRequested`, rather than for what the parent should do next?
5. `model()` lets a child write a value its parent owns. What is a model actually made of, and when is that exception to one-way flow justified?
6. An input signal is read-only, yet a child can still change its parent's data through it. How, and why is that a problem even when part of the screen updates?

## 002 - Services and Shared State

1. What's the sign that a piece of data should move out of components and into a service?
2. How do we decide whether a piece of code belongs in a component or in a service?
3. Why does a service keep its writable signal private and expose a read-only view and methods instead?
4. Why does sharing state through a service depend on the service being a singleton?

## 003 - The Injector Hierarchy

1. When a component calls `inject()`, how does Angular decide which instance of a service it receives?
2. When is providing a service at the component level the right choice instead of using the app-wide instance?
3. Adding a service to a component's `providers` "to make sure it's available" builds and runs without errors. What goes wrong?
4. What mistake does `@Service({ autoProvided: false })` turn into an error, and why is that useful?
5. Why does a configuration object need an injection token to be injected, and what does a token offer over simply exporting a constant?
