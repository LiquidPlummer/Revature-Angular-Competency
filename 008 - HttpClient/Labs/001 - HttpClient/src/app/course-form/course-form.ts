import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NewCourse } from '../course';

@Component({
  selector: 'app-course-form',
  imports: [FormsModule],
  templateUrl: './course-form.html',
  styleUrl: './course-form.css',
})
export class CourseForm {
  save = output<NewCourse>();

  protected title = signal('');
  protected instructor = signal('');
  protected startDate = signal('2027-09-06');
  protected tuition = signal(1000);
  protected seatsLeft = signal(20);

  protected submit() {
    this.save.emit({
      title: this.title(),
      instructor: this.instructor(),
      startDate: this.startDate(),
      tuition: this.tuition(),
      seatsLeft: this.seatsLeft(),
    });
    this.title.set('');
    this.instructor.set('');
  }
}
