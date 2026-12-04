import { JsonPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';

interface Suggestion {
  title: string;
  email: string;
  reason: string;
}

@Component({
  imports: [FormField, FormRoot, JsonPipe],
  selector: 'app-suggest-course',
  styleUrl: './suggest-course.css',
  templateUrl: './suggest-course.html',
})
export class SuggestCourse {
  protected model = signal<Suggestion>({ title: '', email: '', reason: '' });
  protected sent = signal(false);

  protected suggestionForm = form(
    this.model,
    (path) => {
      required(path.title, { message: 'Tell us which course you would like.' });
      minLength(path.title, 3, { message: 'Use at least 3 characters.' });
      validate(path.title, ({ value }) => {
        const title = value();
        return /[A-Z]/.test(title) && title === title.toUpperCase()
          ? { kind: 'allCaps', message: "Please don't write the title in capitals." }
          : undefined;
      });
      required(path.email, { message: 'We need an email address to reply to.' });
      email(path.email, { message: "That doesn't look like an email address." });
      maxLength(path.reason, 200, { message: 'Keep the reason under 200 characters.' });
    },
    {
      submission: {
        action: async () => {
          console.log('Suggestion sent', this.model());
          this.sent.set(true);
        },
        onInvalid: () => console.log('Suggestion not sent: the form is invalid'),
      },
    },
  );

  protected charactersLeft = computed(() => 200 - this.model().reason.length);

  protected startOver() {
    this.model.set({ title: '', email: '', reason: '' });
    this.suggestionForm().reset();
    this.sent.set(false);
  }
}
