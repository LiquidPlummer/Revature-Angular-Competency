# Reading Questions: Routing

## 001 - Routes and Navigation

1. Why do links inside an Angular app use `routerLink` rather than a plain `href`?
2. Routes are matched in order, and the first match wins. What does that mean for where the `**` wildcard route goes, and for an empty-path redirect without `pathMatch: 'full'`?
3. The router reuses a component when only its route parameter changes. Why does that make `computed()` the right way to derive data from the parameter?
4. When does a value belong in a query parameter rather than a route parameter?
5. When should navigation be done with `Router.navigate()` instead of a link?
6. What do child routes give a section of an app that separate top-level routes wouldn't?

## 002 - Lazy Loading

1. What does lazy loading change about when a route's code reaches the browser, and why does `loadComponent` make that possible where `component` doesn't?
2. Which routes are worth loading lazily, and why not make every route lazy?

## 003 - Route Guards

1. Why is a route guard a better place for an access check than the target component's `ngOnInit`?
2. Why should a guard that blocks a navigation usually return a `UrlTree` rather than `false`?
3. Why can a functional guard call `inject()`, and why did functions replace guard classes?
4. Why is a route guard not a security measure, and what is it actually for?
