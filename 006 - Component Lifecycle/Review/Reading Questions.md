# Reading Questions: Component Lifecycle

## 001 - Lifecycle Hooks

1. Why does a component start its work in `ngOnInit` rather than in its constructor?
2. Why does a `setInterval` started by a component keep running after the component is destroyed, and what does that cost the app over time?
3. What does registering cleanup with `DestroyRef.onDestroy()` offer over putting the same code in `ngOnDestroy`?
4. Why does code that needs the component's rendered elements belong in `ngAfterViewInit`, and how should that hook change what the template shows?
5. With signal inputs, why is a value derived from an input better expressed as a `computed()` than recalculated in a lifecycle hook?
