# Pipes

A **pipe** transforms a value for display, right in the template, using the `|` character:

```html
<p>{{ course.tuition | currency }}</p>
<p>{{ course.startDate | date }}</p>
<p>{{ course.title | uppercase }}</p>
```

*Pipes formatting a number as currency, a date string as a readable date, and a title in capitals.*

The value on the left is passed into the pipe, and whatever the pipe returns is what renders.

---

## Display Only

A pipe changes what the user sees, never the data itself:

```html
<p>{{ course.tuition | currency }}</p>   <!-- $1,200.00 -->
<p>{{ course.tuition }}</p>              <!-- 1200 -->
```

*The same property with and without a pipe. The underlying value is still the number 1200.*

That separation is the point. `tuition` stays a number, so arithmetic and comparisons still work, and sending it to a server sends a number. The alternative, formatting in the class and storing `"$1,200.00"`, breaks all of that and fixes one currency and one format at the moment the value is created.

So the rule is: **use a pipe when the transformation is purely presentational**, such as currency symbols, date formats and capitalization. If the transformed value is needed in logic, it belongs in the class, usually as a `computed()` signal.

---

## Built-in Pipes

Angular's built-in pipes come from `@angular/common`. Like components and directives, each must be imported by the component whose template uses it:

```typescript
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';

@Component({
  imports: [CurrencyPipe, DatePipe, UpperCasePipe],
  selector: 'app-course-list',
  templateUrl: './course-list.html',
})
export class CourseList { … }
```

*Importing three built-in pipes. The class name is the pipe's name with `Pipe` appended.*

A missing import fails the build with `NG8004: No pipe found with name 'date'`.

The ones we'll use most:

| Pipe | Class | Example | Renders |
|---|---|---|---|
| `date` | `DatePipe` | `'2027-01-11' \| date` | Jan 11, 2027 |
| `currency` | `CurrencyPipe` | `1200 \| currency` | $1,200.00 |
| `number` | `DecimalPipe` | `1234.567 \| number` | 1,234.567 |
| `percent` | `PercentPipe` | `0.85 \| percent` | 85% |
| `uppercase`, `lowercase`, `titlecase` | `UpperCasePipe`, … | `'angular basics' \| titlecase` | Angular Basics |
| `json` | `JsonPipe` | `course \| json` | the object as JSON text |

*Common built-in pipes. `date` accepts a `Date`, a timestamp, or an ISO date string, which is how dates usually arrive from a server.*

`json` is a debugging tool. When a template shows `[object Object]` or a binding isn't showing what we expect, `{{ course | json }}` shows exactly what's there. It doesn't belong in finished screens.

---

## Parameters and Chaining

Many pipes take **parameters**, written after the pipe name and separated by colons:

```html
{{ course.startDate | date: 'fullDate' }}                     <!-- Monday, January 11, 2027 -->
{{ course.startDate | date: 'MM/dd/yyyy' }}                   <!-- 01/11/2027 -->
{{ course.tuition | currency: 'EUR' }}                        <!-- €1,200.00 -->
{{ course.tuition | currency: 'USD' : 'symbol' : '1.0-0' }}   <!-- $1,200 -->
```

*Parameters choosing a date format, a currency, and how many decimal places to show.*

The last parameter is a **digits format**, `minIntegerDigits.minFractionDigits-maxFractionDigits`, so `'1.0-0'` means no decimal places. `number` and `percent` accept it too.

Parameters are template expressions, so they can come from the component, as in `currency: selectedCurrency()`.

**Chaining** passes one pipe's output into the next, left to right:

```html
{{ course.startDate | date: 'fullDate' | uppercase }}   <!-- MONDAY, JANUARY 11, 2027 -->
```

*Formatting a date, then capitalizing the result.*

Order matters, because each pipe receives what the previous one returned. Here `uppercase` receives a string, which it can capitalize; reversed, `date` would receive a capitalized date string.

Pipes also bind more loosely than other operators. In `{{ price + fee | currency }}`, the sum is computed first and then formatted. When a pipe follows anything more complex, such as a ternary, parenthesize the expression to make the intent clear: `{{ (isMember() ? memberPrice : price) | currency }}`.

---

## Writing a Custom Pipe

When no built-in pipe fits, we write one. Suppose each course should show a status label based on its seats: "Full", "Almost full" or "Open". The CLI generates the pipe:

```bash
ng generate pipe seat-status
```

*Generating a custom pipe. This creates `seat-status-pipe.ts` with a class named `SeatStatusPipe`.*

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'seatStatus',
})
export class SeatStatusPipe implements PipeTransform {
  transform(seatsLeft: number, almostFullAt = 3): string {
    if (seatsLeft === 0) {
      return 'Full';
    }
    return seatsLeft <= almostFullAt ? 'Almost full' : 'Open';
  }
}
```

*A custom pipe turning a seat count into a label. The optional second parameter sets the "almost full" threshold.*

- **`name`** is what templates write after the `|`. It's camelCase and must be unique in the app.
- **`transform()`** does the work. Its first parameter is the piped value; any further parameters are the ones passed after colons in the template. The `PipeTransform` interface requires it.
- The **return value** is what renders.

The pipe goes in the component's `imports`, and then it's used like any built-in:

```html
<span>{{ course.seatsLeft | seatStatus }}</span>        <!-- 3 seats: Almost full -->
<span>{{ course.seatsLeft | seatStatus: 5 }}</span>     <!-- 12 seats: Open -->
```

*Using the custom pipe with its default threshold and with an explicit one.*

---

## Pure Pipes: Why Mutation Doesn't Re-run a Pipe

Pipes are **pure** by default: Angular remembers each pipe's last input and parameters, and calls `transform()` again only when one of them changes. Comparison is by reference, just as it is for signals. That makes pipes cheap: a template may be checked many times while the value stays the same, and the pipe runs once.

The consequence is the same trap as with signals. Mutating an array or object doesn't change its reference, so a pipe that receives it doesn't re-run:

```typescript
this.names().push('Ben');                         // a pipe on names() will NOT re-run
this.names.update((names) => [...names, 'Ben']);  // a new array, so it will
```

*Mutating an array leaves its reference unchanged, so a pure pipe keeps showing its old result.*

Code that already produces new arrays and objects for signals works with pure pipes automatically. Pipes are meant for formatting single values; deriving a new collection, such as filtering or sorting a list, belongs in a `computed()` signal.

---

## Key Takeaways

- A pipe formats a value for display without changing the underlying data. Use one when the transformation is purely presentational.
- Built-in pipes such as `date`, `currency`, `number`, `percent` and `uppercase` come from `@angular/common` and must be in the component's `imports`, like any template dependency.
- Parameters follow colons; chained pipes run left to right, each receiving the previous result. Parenthesize complex expressions before a pipe.
- A custom pipe is a class with `@Pipe` and a `transform()` method whose first parameter is the piped value.
- Pipes are pure: they re-run only when their input or parameters change by reference, so mutating an array doesn't update them. Produce new values instead, and use `computed()` to derive collections.
