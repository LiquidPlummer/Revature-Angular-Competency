# The DOM and Single-Page Apps

Every web framework, Angular included, ends up doing the same job: changing what the browser shows, using the browser's own API. Before Angular takes that job off our hands, it's worth doing a little of it ourselves, so we know exactly what's being automated.

---

## The DOM

When the browser loads an HTML page, it doesn't keep the HTML as text. It parses it into a tree of objects called the **Document Object Model (DOM)**. Every element becomes an object with properties and methods, nested under its parent the same way the tags were nested in the markup.

```html
<body>
  <h1>Course Catalog</h1>
  <ul id="course-list">
    <li>Angular Foundations</li>
  </ul>
</body>
```

*A small page. The browser turns each of these elements into an object.*

```
document
└── html
    └── body
        ├── h1               "Course Catalog"
        └── ul#course-list
            └── li           "Angular Foundations"
```

*The DOM tree the browser builds from that markup.*

What's on screen is always a picture of the DOM, not of the original HTML. When JavaScript changes a DOM object, the browser repaints to match, and the HTML file on the server is never touched. That one fact is what every single-page application is built on.

The browser's developer tools make the difference visible. **View Page Source** shows the HTML the server sent. The **Elements** panel shows the live DOM as it is right now, including everything JavaScript has added or changed since the page loaded.

---

## Working with the DOM Directly

The global `document` object is the entry point to the tree. A handful of methods and properties cover most of what a page needs.

### Finding Elements

`querySelector()` takes a CSS selector and returns the first matching element, or `null` if nothing matches. `querySelectorAll()` returns every match.

```javascript
const list = document.querySelector('#course-list');
const heading = document.querySelector('h1');
const allItems = document.querySelectorAll('li');
```

*Finding elements by id, by tag name, and all of a kind, using the same selectors we'd write in CSS.*

### Changing Text and Classes

`textContent` reads or replaces an element's text. `classList` adds, removes, and toggles CSS classes, so JavaScript decides *which* styles apply while the stylesheet still decides *what they look like*.

```javascript
heading.textContent = 'Spring Catalog';
heading.classList.add('highlight');
heading.classList.toggle('hidden');
```

*Replacing a heading's text, adding a class, then toggling another class on or off.*

`textContent` always treats its value as plain text. Setting it to `'<b>Sale</b>'` shows the literal characters, tags included, which makes it the safe choice for displaying data.

### Creating Elements

`createElement()` makes a new element, and `appendChild()` attaches it inside a parent. Until it's attached, the new element exists only in memory and nothing appears on screen.

```javascript
const titles = ['Angular Foundations', 'TypeScript Essentials', 'RxJS in Practice'];

for (const title of titles) {
  const item = document.createElement('li');
  item.textContent = title;
  list.appendChild(item);
}
```

*Building one list item per title and adding each to the list.*

### Responding to Events

`addEventListener()` registers a function to run whenever an event happens on an element. Event names are written without the `on` prefix: `click`, `input`, `submit`, `keyup`.

```javascript
let enrolled = 0;

document.querySelector('#enroll').addEventListener('click', () => {
  enrolled = enrolled + 1;
  document.querySelector('#enrolled-count').textContent = enrolled;
});
```

*A click handler that updates a counter, then updates the screen to show it.*

Notice the second line inside the handler. Changing `enrolled` changes a variable and nothing else. The page only shows the new number because we found the element and set its text ourselves.

---

## Traditional Sites and Single-Page Apps

In a **traditional site**, every link is a request to the server. The browser throws the current page away, the server sends a complete new HTML page, and the browser builds a fresh DOM from it. Any JavaScript state from the previous page is gone.

A **single-page application (SPA)** loads one page, once. When the user "navigates", JavaScript uses the same calls we've just seen to change part of the DOM in place, and the browser never requests a new page. The URL still changes, so the back button and bookmarks keep working.

The simplest way to see that is with the URL's **hash**, the part after `#`. Clicking a link to `#about` changes the URL without sending any request, and the browser fires a `hashchange` event we can listen for:

```html
<nav>
  <a href="#catalog">Catalog</a>
  <a href="#about">About</a>
</nav>
<section id="catalog" class="view">…</section>
<section id="about" class="view hidden">…</section>
```

```javascript
function showView() {
  const current = location.hash.slice(1) || 'catalog';
  for (const view of document.querySelectorAll('.view')) {
    view.classList.toggle('hidden', view.id !== current);
  }
}

window.addEventListener('hashchange', showView);
showView();
```

*Two "pages" in one document. Each hash change shows the matching section and hides the other.*

`classList.toggle()` with a second argument forces the class on (`true`) or off (`false`), so each section is hidden unless its id matches the hash. That's the whole trick behind an SPA's navigation, done by hand. Angular's router, from the Routing unit, does the same job with clean URLs instead of hashes. The next topic, *What Angular Is*, covers what the SPA model costs and what it buys.

---

## Why This Gets Hard by Hand

Look again at the counter. The number of enrolled courses exists twice: once in the `enrolled` variable, and once as text in the DOM. Every piece of code that changes the variable also has to remember to update the screen.

With one number in one place, that's manageable. Now suppose the count also appears in the navigation bar, a "you haven't enrolled yet" message has to disappear after the first enrollment, the enrolled course should be highlighted in the catalog, and a My Courses page lists every enrolled title. Every enrollment has to update all of them, and every new feature that changes enrollments has to remember all of them too. Forget one, and the screen shows stale information with no error at all.

This is the real problem a framework solves. **Application state and the DOM drift apart**, and keeping them in agreement by hand is work that grows with every feature. Angular lets us describe what the screen should show for any state, and keeps the DOM matching it for us. The Signals and Data Binding unit looks closely at how it knows when to update.

---

## Key Takeaways

- The browser turns HTML into the **DOM**, a tree of objects. The screen always reflects the DOM, and JavaScript can change it at any time.
- `querySelector()` finds elements, `textContent` and `classList` change them, `createElement()` and `appendChild()` add new ones, and `addEventListener()` runs code when something happens.
- A traditional site loads a new page from the server for every navigation. A single-page application loads one page and changes its DOM in place, keeping the URL in step.
- Doing this by hand means every change to our data must also update every element that displays it. State and DOM drift apart, which is the problem Angular exists to solve.
