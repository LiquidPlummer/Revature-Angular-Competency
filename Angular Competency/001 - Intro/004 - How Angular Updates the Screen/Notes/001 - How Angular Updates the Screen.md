# How Angular Updates the Screen

Here is the question that every UI framework exists to answer:

> A value in our code changed. How does the screen find out?

It sounds trivial. It isn't — it's the hardest problem in front-end development, and the reason frameworks exist at all. These notes are about the shape of the answer, not the details. We won't write much code here. The goal is vocabulary and a mental model, so that later, when a value changes and the screen doesn't move, we know what kind of problem we're looking at.

---

## The Problem, Without a Framework

Suppose we're building a counter with no framework. Plain HTML and JavaScript:

```html
<p id="count">0</p>
<button id="inc">Add one</button>
```

*The markup for a hand-built counter — a paragraph showing the count and a button to increase it.*

```javascript
let count = 0;

document.getElementById('inc').addEventListener('click', () => {
  count = count + 1;
  document.getElementById('count').textContent = count;
});
```

*A counter written by hand — after changing the variable, we must also find the element and update its text ourselves.*

Two lines do two entirely different jobs. `count = count + 1` updates our data. `textContent = count` updates the screen. Nothing connects them. If we forget the second line, the variable is correct and the screen is stale, and the browser will never tell us.

Now scale that. The count also appears in a header badge, and a "cart is empty" message shows only when it's zero, and a checkout button is disabled below one, and each of those lives in a different part of the page. Every place that displays `count` needs its own update line, and every code path that changes `count` needs to remember all of them. Add a second variable and the wiring multiplies.

This is the failure mode of hand-written DOM code, and it's not really about typing. It's that **the truth now lives in two places** — in our variables and in the DOM — and keeping them in agreement is a manual, error-prone chore that grows faster than the app does.

---

## What a Framework Does Instead

Angular inverts the arrangement. We don't update the DOM. We describe, once, what the DOM should look like for any given state:

```html
<p>{{ count }}</p>
<button (click)="increment()">Add one</button>
```

*An Angular template declaring that this paragraph displays whatever `count` currently holds — we never write DOM update code.*

```typescript
export class Counter {
  count = 0;

  increment() {
    this.count = this.count + 1;
  }
}
```

*The component class changes only the data. Angular is responsible for making the screen match.*

`increment()` changes the variable and stops. There's no line that touches the paragraph. Angular's job is to notice that `count` changed and update every place the template displays it.

This is the shift from **imperative** to **declarative** UI. Imperative code says *how* to change the screen, step by step. Declarative code says *what* the screen should show, and lets the framework work out the steps. We describe the relationship between data and display once, and it holds for every future value.

The name for the framework's side of that bargain is **change detection**: the process by which Angular figures out that data has changed and updates the DOM to match.

---

## The Component Tree

Before we can talk about how Angular checks for changes, we need to know what it's checking.

An Angular application is a **tree of components**. One root component contains others, which contain others still, mirroring the structure of the page:

```
App
├── Header
│   └── UserBadge
├── ProductList
│   ├── ProductCard
│   ├── ProductCard
│   └── ProductCard
└── Footer
```

*The component tree — every Angular application is a hierarchy of components rooted at a single top-level component.*

Each component owns a piece of the screen and the data behind it. The tree isn't a metaphor; Angular holds this structure in memory and walks it. When change detection runs, it runs *over this tree*, and the tree's shape determines the order in which components are checked.

---

## The Render Cycle

So what actually happens between `this.count = 1` and the paragraph showing `1`?

The assignment itself does nothing to the screen. It's a plain JavaScript property write. What matters is what happens next:

1. **Something triggers a check.** Historically this was any browser event — a click, a timer firing, an HTTP response arriving. Angular has hooks into these, so it knows when application code has just finished running and data may have changed.
2. **Angular walks the component tree**, from the root down. For each component, it compares the current value of every template binding against the value from the last check.
3. **Where a value differs, Angular updates that specific piece of DOM.** Only the changed binding — not the component, not the page.
4. **The browser repaints.**

Step 3 is the part worth emphasizing, because the mental picture people arrive with is usually wrong. Angular does *not* rebuild the page, and it doesn't re-run our component class. It updates individual bindings — one text node, one attribute, one class. The DOM is expensive to touch, and Angular touches as little of it as it can.

The word **re-render** is used loosely to mean "Angular checked this component and updated whatever changed." It doesn't mean the component was recreated or its constructor ran again. Component instances persist; only bindings update.

---

## Why This Is a Framework's Job

We could write change detection ourselves. People did, for years. But look at what we'd be signing up for:

- Knowing every place in the DOM that depends on each variable
- Knowing every code path that can change each variable
- Keeping the two lists in sync as the app grows and multiple people edit it
- Updating the DOM efficiently enough that scrolling stays smooth
- Doing all of the above correctly for data that arrives asynchronously

That's a system, and every application would need its own. Angular's contribution is that this system is written once, tested, optimized, and shared. The tradeoff is that we accept its rules about how state is declared and changed. When we follow those rules, updates are automatic. When we work around them, they aren't — which is precisely the bug we're about to name.

---

## The Symptom: "The Value Changed but the Screen Didn't"

This is the most common confusing bug in Angular, and recognizing it early saves hours.

The shape is always the same. We log a value and it's correct. We inspect the object and it's correct. The screen shows the old value. Nothing errored.

What's happened is that our data changed **without Angular noticing**. It's not that Angular checked and got it wrong — it's that no check was triggered. The classic causes:

- The change happened in code Angular doesn't have visibility into — a callback from a third-party library, or a native browser API used directly.
- The change happened inside a mutation Angular's checking strategy doesn't look for, such as pushing onto an array when Angular is comparing object references.
- Angular is configured to check only on specific triggers, and this change wasn't one of them.

The fix depends on the cause, and every one of them is covered later. What matters now is the diagnosis: **when data is right and the screen is wrong, the question is not "why is my value wrong" but "why didn't change detection run."** Knowing to ask that question is most of the work.

Angular DevTools, a browser extension, makes this visible — it shows the component tree and which components were checked on a given cycle. We'll use it when we get to signals.

---

## Where This Is Heading

The model described above — trigger a check, walk the tree, compare every binding — is how Angular has worked for most of its life. It's reliable, and it's why Angular applications rarely have stale-screen bugs. But it's also more work than strictly necessary: a click on one button causes Angular to check bindings in components that couldn't possibly have changed.

The direction Angular has moved is toward **fine-grained reactivity** — a system where a piece of state knows exactly which parts of the screen depend on it, so a change updates those parts and nothing else. No tree walk, no comparing bindings that didn't change. That mechanism is **signals**, and it gets a full treatment in Fundamentals.

For now, the useful frame is this: everything Angular does about updating the screen is an answer to the question we opened with. The older answer checks broadly and reliably. The newer answer tracks precisely. Both exist in current Angular, and understanding the question is what makes both make sense.

---

## Key Takeaways

- Without a framework, data and the DOM are two separate sources of truth, and keeping them in agreement is manual work that scales badly.
- Angular is declarative: we describe what the screen should show for a given state, and Angular makes the DOM match.
- **Change detection** is the name for that process — noticing data changed and updating the DOM.
- An Angular app is a **component tree**, and change detection walks it from the root.
- Angular updates individual bindings, not whole pages. A "re-render" doesn't recreate the component or re-run its constructor.
- The classic symptom of a change-detection problem is correct data with a stale screen and no error. The right question is "why didn't change detection run," not "why is my value wrong."
- Angular is moving from checking the tree broadly toward fine-grained tracking with signals, covered in Fundamentals.
