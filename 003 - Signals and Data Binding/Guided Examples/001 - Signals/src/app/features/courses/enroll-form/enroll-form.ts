import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-enroll-form',
  styleUrl: './enroll-form.css',
  templateUrl: './enroll-form.html',
})
export class EnrollForm {
  protected studentName = signal('');
  protected note = signal('');
  protected tuition = signal(1200);
  protected discount = signal(0);
  protected confirmation = signal('');

  protected total = computed(() => this.tuition() * (1 - this.discount()));

  protected applyPromo(code: string) {
    this.discount.set(code.trim().toUpperCase() === 'EARLY10' ? 0.1 : 0);
  }

  protected onNoteInput(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    this.note.set(textarea.value);
  }

  protected submit() {
    const name = this.studentName().trim();
    if (name !== '') {
      this.confirmation.set(`${name} is enrolled. Total due: $${this.total()}.`);
    }
  }
}
