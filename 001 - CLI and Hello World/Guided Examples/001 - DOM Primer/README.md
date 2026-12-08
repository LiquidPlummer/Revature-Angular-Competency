# DOM Primer

This project is a two-page course catalog written in plain HTML and JavaScript, with no framework at all. It lists three courses with an **Enroll** button each, and a My Courses page shows what we've enrolled in. Through it we'll explore the DOM, the browser API for finding, changing, and creating elements and responding to events, and how a single-page application switches pages without asking the server for a new one.

---

## Running the Project

| Tool | Version |
|---|---|
| Web browser | Any current version of Chrome, Edge, Firefox or Safari |

*There's nothing to install. The project is three files the browser reads directly.*

Open `index.html` in a browser, either by double-clicking it or by dragging it onto a browser window. There's no build step and no server.

| File | What it holds |
|---|---|
| `index.html` | The page's structure, with empty lists for JavaScript to fill |
| `main.js` | The data, and every change made to the page |
| `styles.css` | A few styles, including the `hidden` and `enrolled` classes the script toggles |

*The project's three files.*

---

## Overview

Every framework, Angular included, ends up making the same few calls to the browser that this project makes by hand. The browser turns HTML into the **DOM**, a tree of objects, and what's on screen always reflects that tree, so changing a DOM object changes the page. Our script finds elements with `querySelector()`, changes them with `textContent` and `classList`, creates new ones with `createElement()` and `appendChild()`, and reacts to the user with `addEventListener()`. A **single-page application** is built from exactly these calls: it loads one page and rewrites parts of it as the user moves around. The catch, and the reason frameworks exist, is that our data and the DOM are two separate copies of the truth, and every change to the data must be copied to every element that shows it.

---

## The Page Before JavaScript

Open `index.html` in an editor. The course list and the My Courses list are both empty:

```html
<section id="catalog" class="view">
  <h2>All Courses</h2>
  <ul id="course-list"></ul>
</section>

<section id="my-courses" class="view hidden">
  <h2>My Courses</h2>
  <p id="no-courses">You haven't enrolled in anything yet.</p>
  <ul id="my-course-list"></ul>
</section>
```

*`index.html`. Two sections, one hidden, with empty lists. Every course on screen is added later by `main.js`.*

When the browser reads this file, it parses it into the **Document Object Model (DOM)**: a tree of objects, one per element, nested the way the tags are nested. The page we see is drawn from that tree. JavaScript can change the tree at any time, and the browser repaints to match, while the HTML file itself never changes.

The `<script>` tag in the `<head>` loads `main.js` with `defer`, which tells the browser to run the script only after the whole page has been parsed, so every element the script looks for already exists.

**Show it working:**

1. In the browser, right-click the page and choose **View Page Source**. This is the HTML the browser received: the `<ul id="course-list">` is empty.
2. Open the developer tools (F12) and select the **Elements** panel. Expand `<main>` and the first `<section>`. Here the same `<ul>` holds three `<li>` elements. The Elements panel shows the live DOM, after our script ran.

---

## Finding Elements

The script starts by finding the elements it will change later:

```javascript
const courseList = document.querySelector('#course-list');
const enrolledCount = document.querySelector('#enrolled-count');
const noCourses = document.querySelector('#no-courses');
const myCourseList = document.querySelector('#my-course-list');
```

*`main.js`. Looking up four elements by id, once, and keeping references to them.*

`document` is the root of the DOM tree. `querySelector()` takes a CSS selector, here `#` and an id, and returns the first element that matches, or `null` if none does. Its sibling `querySelectorAll()` returns every match; we'll use it for switching pages.

Each constant now holds the actual DOM object. Changing a property on `enrolledCount` changes the number on screen.

**Try it:** in the developer tools, switch to the **Console** panel and type `document.querySelector('h1').textContent = 'Hello, DOM'`. The page heading changes immediately. Reload the page to put it back.

---

## Building the List

`renderCatalog()` turns the `courses` array into list items:

```javascript
function renderCatalog() {
  for (const course of courses) {
    const item = document.createElement('li');

    const title = document.createElement('strong');
    title.textContent = course.title;
    item.appendChild(title);

    const details = document.createElement('span');
    details.textContent = ` with ${course.instructor}, ${course.seatsLeft} seats left`;
    item.appendChild(details);

    const button = document.createElement('button');
    button.textContent = 'Enroll';
    button.disabled = course.seatsLeft === 0;
    button.addEventListener('click', () => enroll(course, item, details, button));
    item.appendChild(button);

    courseList.appendChild(item);
  }
}
```

*`main.js`. For each course, build an `<li>` containing a title, details and a button, then attach it to the list.*

Three calls do the work:

- **`createElement()`** makes a new element. It exists only in memory, and nothing appears on screen yet.
- **`textContent`** sets the element's text. The value is always treated as plain text, never as markup, so data can't inject tags into the page.
- **`appendChild()`** attaches one element inside another. Only when the finished `<li>` is appended to `courseList`, which is already part of the page, does the course appear.

`button.disabled` is another DOM property, set the same way as `textContent`. **RxJS in Practice** has no seats left, so its button starts disabled.

**Optional experiment:** add a fourth course to the `courses` array, such as `{ id: 104, title: 'Web Accessibility', instructor: 'Lee Park', seatsLeft: 6 }`, save, and reload the page. A fourth row appears, built by the same loop. Remove it again afterward.

---

## Responding to Clicks

While building each button, `renderCatalog()` registered a click handler with **`addEventListener()`**. The handler calls `enroll()`:

```javascript
function enroll(course, item, details, button) {
  course.seatsLeft = course.seatsLeft - 1;
  enrolled.push(course);

  details.textContent = ` with ${course.instructor}, ${course.seatsLeft} seats left`;
  button.disabled = true;
  item.classList.add('enrolled');

  enrolledCount.textContent = enrolled.length;
  noCourses.classList.add('hidden');

  const myItem = document.createElement('li');
  myItem.textContent = course.title;
  myCourseList.appendChild(myItem);
}
```

*`main.js`. The first two lines change the data. Every line after that updates a different part of the page to match.*

`addEventListener('click', …)` runs its function every time the element is clicked. Event names are written without the `on` prefix: `click`, `input`, `keyup`, `submit`.

**`classList`** adds, removes and toggles CSS classes. `item.classList.add('enrolled')` gives the row the `enrolled` class, and `styles.css` decides what that looks like, a light green background. JavaScript chooses which styles apply; the stylesheet still owns the styling.

**Show it working:**

1. Click **Enroll** next to **Angular Foundations**. The row turns green, its seat count drops from 4 to 3, its button disables, and the **My Courses** link in the navigation reads `(1)`.
2. In the **Elements** panel, find that `<li>`. It now has `class="enrolled"`, added by our code.

---

## Two Pages, One Document

The navigation links don't point to other files. They point to **hashes**, the part of a URL after `#`:

```html
<nav>
  <a href="#catalog">Catalog</a>
  <a href="#my-courses">My Courses (<span id="enrolled-count">0</span>)</a>
</nav>
```

*`index.html`. Links that change only the URL's hash.*

Following a hash link changes the address bar but sends no request; the browser stays on the same page and fires a `hashchange` event. Our script listens for it and shows the matching section:

```javascript
function showView() {
  const current = location.hash.slice(1) || 'catalog';
  for (const view of document.querySelectorAll('.view')) {
    view.classList.toggle('hidden', view.id !== current);
  }
}

renderCatalog();
window.addEventListener('hashchange', showView);
showView();
```

*`main.js`. Read the hash, then hide every section except the one whose id matches. It runs once at startup and again on every hash change.*

`location.hash` is `'#my-courses'`, and `slice(1)` drops the `#`. When the hash is empty, we fall back to the catalog. `querySelectorAll('.view')` finds both sections, and `classList.toggle()` with a second argument forces the `hidden` class on (`true`) or off (`false`), so each section is hidden unless its id matches.

This is a **single-page application** in miniature. The browser loaded one document, once. "Navigating" is our script changing which part of that document is visible, while the URL keeps up so the back button and bookmarks still work. A **traditional site** would instead request a whole new page from the server for each link, and the browser would throw away the current page, and every JavaScript variable with it, before drawing the next.

**Show it working:**

1. Open the developer tools' **Network** panel, then click **My Courses**. The section switches, the address bar ends in `#my-courses`, and the Network panel shows no new request.
2. Click the browser's **Back** button. The catalog returns, because going back changed the hash and fired `hashchange` again.
3. Enroll in **TypeScript Essentials**, then open **My Courses**. Both enrolled courses are listed, and the "haven't enrolled" message is gone. Our data survived the page switch because the page was never replaced.

---

## Keeping the Screen in Sync

Look again at `enroll()`. Changing the data takes two lines. Keeping the screen in step takes six more, one for each place that displays enrollment: the row's seat count, its button, its highlight, the count in the navigation, the empty message, and the My Courses list.

None of those updates happen by themselves. The number of enrolled courses lives in two places, the `enrolled` array and the text inside `#enrolled-count`, and only our code keeps them in agreement. Every new feature that changes enrollment, such as a **Drop** button, would need to remember all six places too.

**Optional experiment:** in `enroll()`, comment out the line `enrolledCount.textContent = enrolled.length;`, save, and reload. Enroll in a course. The row turns green and the course appears under My Courses, but the navigation still says `(0)`. The data is right and the screen is wrong, with no error anywhere. Uncomment the line afterward.

That's the problem a framework like Angular solves. Instead of writing the steps to update each element, we describe what each part of the page should show for the current data, and the framework keeps the DOM matching it. The rest of this course is about how Angular does that.

---

## Key Takeaways

- The browser parses HTML into the **DOM**, a tree of objects, and draws the page from it. JavaScript changes the page by changing the DOM; the HTML file never changes.
- `querySelector()` and `querySelectorAll()` find elements; `textContent`, `classList` and properties like `disabled` change them; `createElement()` and `appendChild()` add new ones; `addEventListener()` runs code when something happens.
- A single-page application loads one document and switches views by changing its DOM, keeping the URL in step. Here, hash links and the `hashchange` event do that.
- By hand, our data and the DOM are separate copies, and every change to the data must be copied to every element that shows it. Miss one and the screen goes stale silently. Angular exists to take that job away.
