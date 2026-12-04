# Building the App

An Angular project is TypeScript classes, HTML templates, decorators, and component stylesheets. Browsers understand none of it. `ng build` is the step that turns all of it into something a browser can run — and knowing what comes out the other end answers a question that otherwise nags the whole way through: if the browser can't read any of this, what does it read?

---

## What `ng build` Produces

```bash
ng build
```

*Compiling the application for production into the `dist/` folder.*

The output:

```
dist/my-app/
├── 3rdpartylicenses.txt
└── browser/
    ├── index.html
    ├── main-RZKFZZBR.js
    ├── styles-5INURTSO.css
    └── favicon.ico
```

*The built application — plain HTML, JavaScript, and CSS in `browser/`, plus whatever was in `public/`.*

That's it. **Static files.** No TypeScript, no Angular templates, no decorators, no `node_modules`. Just the three things browsers have always understood. The `browser/` folder is what gets deployed; `3rdpartylicenses.txt` lists the licenses of the libraries bundled into the app.

The odd suffixes in the filenames (`main-RZKFZZBR.js`) are content hashes for **cache busting**. Change the code and the hash changes, so browsers fetch the new file rather than a stale cached one. Change nothing, and the cached copy is reused. This is why `index.html` never references filenames we typed — the build writes those references itself.

### The Source Tree Is Not the App

**Nothing in `src/` is shipped.** The browser never receives `product-list.ts`, never sees `product-list.html` as a file, and has no concept of a component folder. All of it was input to a compiler:

| We write | The browser gets |
|---|---|
| TypeScript classes | JavaScript, with the types erased |
| HTML templates | JavaScript functions that create the DOM |
| `@Component` decorators | Generated code, decorators gone |
| Component CSS files | Styles with rewritten, scoped selectors |
| Dozens of source files | A handful of bundled files |

---

## `ng serve` vs. `ng build`

Both compile the app, and they optimize for opposite things.

| | `ng serve` | `ng build` |
|---|---|---|
| Output | Held in memory | Written to `dist/` |
| Optimization | Minimal, for speed | Full |
| Rebuilds | On every file change | Once |
| Purpose | Development | Deployment |

`ng serve` skips optimization deliberately. Shrinking and combining code takes time, and during development we care about the seconds between saving a file and seeing the result. The flip side: **`ng serve` isn't representative of production.** Sizes and performance differ, and a few problems only appear in a real build. Before deploying, build and serve the output locally:

```bash
ng build
npx http-server dist/my-app/browser
```

*Building the production output and serving it locally to check it behaves as expected.*

---

## Ahead-of-Time Compilation

The most interesting thing the build does is compile **templates**. An Angular template contains syntax only Angular understands — `{{ }}`, `[prop]`, `(event)`, `@if` — so something has to translate it. Angular does that at build time, which is called **ahead-of-time (AOT) compilation**: each template becomes JavaScript that creates and updates the page directly. The browser downloads code that's ready to run, the Angular compiler itself never ships, and — most usefully for us — a template that refers to something that doesn't exist fails the build instead of quietly showing a blank space at runtime.

---

## Reading the Build Output

`ng build` prints a summary:

```
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-RZKFZZBR.js    | main          | 219.15 kB |                60.11 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 219.15 kB |                60.11 kB
```

*The build summary for a new project — raw size is the file on disk, transfer size is roughly what the browser downloads once the server compresses it.*

Each file is a **chunk**:

- **`main`** — our application code plus the parts of Angular it uses
- **`styles`** — the global stylesheet (empty here); each component's own styles travel inside the JavaScript instead

"Initial" means the browser downloads it before the app can start. As an app grows, the build can also produce **lazy chunks** — sections of the app downloaded only when they're needed — listed separately under their own heading. We'll create one in the Routing unit and come back to this summary to find it.

**Transfer size is the number that matters** for network cost, since it's what actually crosses the wire.

---

## Where the Built App Goes

The output is static files, so **anything that serves static files can host an Angular app**: a cloud storage bucket behind a CDN, Netlify, Vercel, GitHub Pages, Azure Static Web Apps, Firebase Hosting, or plain nginx. **No Node.js is required in production.** Node built the app; it has no role in serving it.

There's one catch, and everyone hits it once. In the Routing unit we'll give the app multiple URLs, such as `/courses/42`, handled entirely inside our JavaScript. Loading one of those URLs *directly* — a bookmark, a refresh, a shared link — asks the server for a file at that path, which doesn't exist, so it returns **404**. The fix is to configure the host to return `index.html` for any path that isn't a real file. Every static host supports this, under names like "SPA fallback" or "rewrite all to index.html." The symptom to remember: **clicking around inside the app works, but refreshing or opening a link directly gives a 404.**

---

## Key Takeaways

- `ng build` produces static HTML, JavaScript, and CSS in `dist/<project>/browser/`. Content-hashed filenames handle cache busting.
- Nothing in `src/` ships. TypeScript is compiled and its types erased; templates become JavaScript; decorators disappear.
- `ng serve` skips optimization for speed and isn't representative of production. Build and serve the output locally before deploying.
- Ahead-of-time compilation turns templates into JavaScript at build time, so template mistakes fail the build.
- The build summary lists chunks: `main` and `styles` load up front, and lazy chunks load on demand.
- Any static host works, and no Node.js is needed in production. Once the app has routes, the host must fall back to `index.html` for unknown paths.
