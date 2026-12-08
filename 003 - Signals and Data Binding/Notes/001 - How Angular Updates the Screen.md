# How Angular Updates the Screen

Every UI framework exists to answer one question:

> A value in our code changed. How does the screen find out?

It sounds trivial, and it's the hardest problem in front-end development. These notes are about the shape of Angular's answer: the vocabulary and the mental model we need so that, when a value changes and the screen doesn't, we know what kind of problem we're looking at.

---

## The Problem, Without a Framework

*The DOM and Single-Page Apps*, in the CLI and Hello World unit, built a page by hand. Here's the smallest version of the same problem, a counter with no framework:

```html
<p id="count">0</p>
<button id="inc">Add one</button>
```

```javascript
let count = 0;

document.getElementById('inc').addEventListener('click', () => {
  count = count + 1;
  document.getElementById('count').textContent = count;
});
```

*A hand-built counter. After changing the variable, we must also find the element and update its text ourselves.*

Two lines do two different jobs. `count = count + 1` updates our data; `textContent = count` updates the screen. Nothing connects them. Forget the second line and the variable is correct while the screen is stale, and the browser never says a word.

Now scale it. The count also appears in a header badge, an "empty" message shows only at zero, and a checkout button is disabled below one. Every place that displays `count` needs its own update line, and every code path that changes `count` must remember all of them. The real failure isn't the typing: **the truth now lives in two places**, our variables and the DOM, and keeping them in agreement is manual work that grows faster than the app.

---

## What a Framework Does Instead

Angular inverts the arrangement. We don't update the DOM; we describe, once, what it should show for any state:

```html
<p>{{ count }}</p>
```

*A template line declaring that this paragraph always displays the current value of `count`.*

Our code changes only the data, and Angular makes the screen match. This is the shift from **imperative** UI (saying *how* to change the screen, step by step) to **declarative** UI (saying *what* the screen should show and letting the framework work out the steps).

The framework's side of that bargain is **change detection**: the process by which Angular finds out that data may have changed and updates the DOM to match.

---

## From a Changed Value to a Changed Screen

Change detection runs over the **component tree** from the Components unit: the root component, the components its template places, and so on down. Each component owns a piece of the screen and the data behind it. Between a value changing and the DOM changing, three things happen:

1. **Angular learns that a component may have changed** and marks it as needing a check.
2. **Angular refreshes that component's template.** It re-evaluates each binding, such as each `{{ }}`, and compares the result with what it rendered last time.
3. **Where a result differs, Angular updates that one piece of DOM.** One text node, one attribute. Not the component, and not the page.

Step 3 corrects a common mental picture. Angular doesn't rebuild the page or re-create the component; the component instance persists, and its constructor doesn't run again. When people say a component **re-rendered**, they mean Angular refreshed its bindings and updated whatever changed.

Step 1 is the one that matters most, because nothing happens without it.

---

## Angular Has to Be Told

Assigning a property is a plain JavaScript write. Angular doesn't watch every variable in our app; it would be far too expensive. So a component is refreshed only when Angular has a reason to believe something changed. In a current Angular application, there are two such reasons:

- **An event the template handles.** When a button's click handler in the template runs, Angular knows our code just executed in response, so it checks that component afterward. That's why the **Take a seat** button in the Components unit updated the screen even though it changed a plain property.
- **A signal changes.** A signal is a value that tells Angular when it changes, and which templates display it.

A plain property changed anywhere else, such as in a timer or a callback from a browser API, doesn't give Angular either reason:

```typescript
export class Countdown {
  secondsLeft = 10;

  constructor() {
    setTimeout(() => {
      this.secondsLeft = 9;     // the property changes, the screen doesn't
    }, 1000);
  }
}
```

*A plain property changed from a timer. The value is updated, but nothing tells Angular, so the template keeps showing 10.*

### The Symptom: "The Value Changed but the Screen Didn't"

This is the most confusing bug in front-end Angular, and it always looks the same. We log the value and it's correct. The screen shows the old one. Nothing errored.

Angular didn't check and get it wrong; **no check happened**, because nothing told Angular a check was needed. So when data is right and the screen is wrong, the useful question is not "why is my value wrong?" but "how was Angular supposed to find out about this change?"

That's the job **signals** do, and they're the next topic. Holding state in a signal means every change, from anywhere, tells Angular exactly which parts of the screen depend on it. *Change Detection*, at the end of this unit, looks at the whole process in more detail.

---

## Key Takeaways

- Without a framework, data and the DOM are two sources of truth, and keeping them in agreement is manual work that scales badly.
- Angular is declarative: templates describe what the screen shows for a given state, and **change detection** makes the DOM match.
- Change detection works over the component tree. Angular refreshes a component's bindings and updates only the DOM that changed; it doesn't re-create components.
- Angular refreshes a component only when told: by an event the template handles, or by a signal changing.
- A plain property changed elsewhere (a timer, a callback) leaves the screen stale with no error. The question to ask is how Angular was supposed to find out.
