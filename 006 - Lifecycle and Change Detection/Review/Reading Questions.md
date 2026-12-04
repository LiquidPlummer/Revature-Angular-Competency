# Reading Questions: Lifecycle and Change Detection

## 001 - Lifecycle Hooks

1. Why does a component start its work in `ngOnInit` rather than in its constructor?
2. Why does a `setInterval` started by a component keep running after the component is destroyed, and what does that cost the app over time?
3. What does registering cleanup with `DestroyRef.onDestroy()` offer over putting the same code in `ngOnDestroy`?
4. Why does code that needs the component's rendered elements belong in `ngAfterViewInit`, and how should that hook change what the template shows?
5. With signal inputs, why is a value derived from an input better expressed as a `computed()` than recalculated in a lifecycle hook?

## 002 - Change Detection

1. In a zoneless app, why does a signal changed inside a timer update the screen while a plain property changed the same way doesn't?
2. What gives an OnPush component a reason to be checked, and why is it safe for Angular to skip it otherwise?
3. A parent mutates an object it already passed to a child as an input. Why does the parent's own template update while the OnPush child keeps showing the old value?
4. How do signals let Angular do work in proportion to what changed rather than to the size of the app?
