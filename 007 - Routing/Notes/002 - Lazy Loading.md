# Lazy Loading

Every component a route names with `component:` is imported at the top of `app.routes.ts`, so it's part of the initial download, whether or not the user ever visits its page. For a few pages that doesn't matter. For an app with an admin area most users never open, it means everyone downloads the admin code anyway, and the app starts slower for it.

**Lazy loading** splits a route's code into a separate file that the browser downloads only when the user first navigates there.

---

## `loadComponent`: One Lazy Page

Instead of `component`, a route can give `loadComponent`, a function that imports the component's file:

```typescript
export const routes: Routes = [
  { path: 'courses', component: CourseList },
  {
    path: 'reports',
    loadComponent: () => import('./reports/reports').then((m) => m.Reports),
  },
];
```

*`CourseList` is part of the initial download; `Reports` is downloaded the first time someone visits `/reports`.*

The function uses JavaScript's dynamic `import()`, which loads a file at runtime and returns a Promise of its exports; `.then((m) => m.Reports)` picks the class out. The difference from `component` is that `Reports` is no longer imported at the top of `app.routes.ts`. Nothing in the initial code refers to it directly, so the build can put it in a file of its own.

The router calls the function the first time the route is visited, waits for the download, then renders the component as usual. Later visits use the copy already loaded. Nothing else changes: links, `<router-outlet>` and route parameters all work the same way.

---

## `loadChildren`: A Lazy Section

When a whole section of the app is rarely visited, its child routes can be lazy as a group. The section gets its own routes file:

```typescript
// admin/admin.routes.ts
export const adminRoutes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: ManageCourses },
  { path: 'instructors', component: ManageInstructors },
];
```

*The admin section's routes, in their own file.*

The main configuration points to it with `loadChildren`:

```typescript
{
  path: 'admin',
  loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
},
```

*Loading the admin section's routes, and every component they name, on first visit.*

The child paths are relative to `admin`, so they resolve to `/admin/courses` and `/admin/instructors`, exactly as if they'd been written as `children`. Everything those routes import is downloaded together the first time any `/admin` URL is visited.

A good rule of thumb is to make **sections most users never visit** lazy: admin areas, settings, reports. Pages nearly everyone sees, like the course list, gain nothing from it, since they'd be downloaded straight away anyway.

---

## Finding the Lazy Chunk

The CLI and Hello World unit showed the build summary, with **initial chunks** that load before the app starts. With lazy routes, `ng build` lists a second group:

```
Initial chunk files | Names         |  Raw size | Estimated transfer size
chunk-3KYNKSOJ.js   | -             | 121.71 kB |                36.31 kB
main-KVZHWCA4.js    | main          | 102.53 kB |                25.83 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 224.24 kB |                62.14 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-ZMNSLGL4.js   | admin-routes  | 713 bytes |               713 bytes
chunk-VWDGMCOH.js   | reports       | 318 bytes |               318 bytes
```

*A build with the `loadChildren` admin section and the `loadComponent` reports page. Each became a lazy chunk named after its file.*

Each lazy route became a **lazy chunk**, named after the file it imports. These are small because the example components are tiny; in a real admin area, the lazy chunk is where most of the section's code ends up. The initial total no longer includes them. The initial code is now split in two as well: the unnamed `chunk-…` holds code that `main` and the lazy chunks share, such as Angular itself, so it isn't downloaded twice. Both still load before the app starts.

To watch it happen, open the browser's dev tools on the **Network** tab, filter to **JS**, and navigate to the lazy route. A new `chunk-….js` file appears at that moment, and not before. Navigate away and back, and it isn't downloaded again.

---

## Key Takeaways

- A route's `component` is part of the initial download. Lazy loading defers a route's code until the user first visits it.
- `loadComponent: () => import('./file').then((m) => m.Class)` makes one page lazy.
- `loadChildren` makes a whole group of routes lazy, from their own routes file.
- Each lazy route appears under **Lazy chunk files** in the `ng build` output, and in the Network tab only when the route is first visited.
- Make rarely visited sections lazy; pages almost everyone sees gain nothing.
