# Reading Questions: Control Flow, Directives and Pipes

## 001 - Built-in Control Flow

1. `@if` adds and removes content rather than hiding it. How is that different from hiding an element with CSS, and what does it mean for a component inside the block?
2. Why does Angular require a `track` expression on every `@for`? What would it have to do with the existing rows when the list changes if it had no way to identify items?
3. Why is a unique id usually a better track expression than `$index`?
4. What problem does an `@empty` block solve for the person using the screen, and why keep it attached to the loop?
5. When does `@switch` read more clearly than a chain of `@else if`, and how does its matching differ from a JavaScript `switch`?

## 002 - Attribute Directives

1. Why are class bindings usually preferred to style bindings, and when is a style binding the right tool?
2. When does behavior call for a custom attribute directive rather than a class binding in a template, and when does it call for a component instead?
3. What is a directive's host, and how does the `host` property let a directive change it without touching the DOM directly?
4. A component missing from `imports` fails the build, but a directive missing from `imports` produces no error at all. Why the difference?
5. In what sense is a component a directive, and why can an element match only one component while carrying many directives?

## 003 - Pipes

1. Why format a value with a pipe in the template instead of storing the formatted string in the class?
2. When does a transformation belong in a `computed()` signal rather than a pipe?
3. Why does the order of chained pipes matter?
4. What does it mean that pipes are pure, and why does that make them cheap to use?
5. Why doesn't adding an item to an array with `push()` re-run a pipe that receives the array?
