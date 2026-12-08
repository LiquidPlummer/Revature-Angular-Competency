# Reading Questions: CLI and Hello World

## 000 - TypeScript for Angular (pre-read)

1. TypeScript's types are erased before the browser runs our code. Given that, what kinds of mistakes does the type system protect us from, and what kinds can it never catch?
2. Why should a component property that only its template reads be marked `protected` rather than `private`?
3. When we call `http.get<Product[]>(...)`, the result is treated as a `Product[]` from then on. Why is that a promise we're making to the compiler rather than something it has verified?
4. Decorators are described as configuration rather than behavior. What does `@Component` actually add to a class, and who uses that information?
5. Why is frequent use of the definite assignment assertion (`!`) usually a sign that a type is wrong?

## 001 - The DOM and Single-Page Apps

1. When JavaScript changes a DOM object, the page on screen changes, yet the HTML file the server sent stays exactly the same. Why?
2. How does a single-page application move between "pages" without requesting a new page from the server, and why do the back button and bookmarks still work?
3. When we update the page by hand, why can a change to our data leave the screen out of date without any error, and why does that risk grow as an application adds features?

## 002 - What Angular Is

1. A single-page application loads more JavaScript up front than a server-rendered site. What does it get in exchange, and what kind of application makes that trade worthwhile?
2. What does "inversion of control" mean, and how does it explain why Angular is called a framework rather than a library?
3. Angular decides our language, structure, routing, HTTP, forms, and tooling. What does a team gain from giving up that freedom?
4. Why does it matter which Angular version a tutorial or article was written for, and how can we tell when one is out of date?

## 003 - The Angular CLI

1. Why do we need Node.js on a development machine, but not on the server that hosts the finished application?
2. What does `ng generate` give a project beyond saving keystrokes?

## 004 - Project Anatomy and Bootstrapping

1. Trace what happens from the moment the browser loads `index.html` until the root component appears on screen. What does each step contribute?
2. How does Angular decide which element on the page to render the root component into, and what follows from that?
3. Angular registers its own services, such as the router, without any help from the app. Why does `app.config.ts` still need `provideRouter(routes)`?
4. Why does organizing an application by feature hold up better as it grows than organizing it by file type?

## 005 - Building the App

1. None of our `.ts` files or HTML templates reach the browser. What happens to them during the build?
2. What is ahead-of-time compilation, and what benefit does it give us while we're developing?
3. Why do built filenames include a hash such as `main-RZKFZZBR.js`?
4. Why does `ng serve` skip optimization, and why does that mean we should check a real build before deploying?
5. Why can an Angular application be hosted on any static file host, with no application server?
6. Once an application has routes, why must its host be configured to return `index.html` for paths that don't match a file?
