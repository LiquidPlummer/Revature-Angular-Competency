import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NewCourse } from '../course';
import { CourseService } from '../course-service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-add-course',
  styleUrl: './add-course.css',
  templateUrl: './add-course.html',
})
export class AddCourse {
  private courseService = inject(CourseService);

  protected title = signal('');
  protected instructor = signal('');
  protected startDate = signal('');
  protected tuition = signal(1000);
  protected seatsLeft = signal(20);

  protected added = signal('');
  protected failed = signal(false);

  protected save(form: NgForm) {
    const course: NewCourse = {
      title: this.title(),
      instructor: this.instructor(),
      startDate: this.startDate(),
      tuition: this.tuition(),
      seatsLeft: this.seatsLeft(),
    };

    this.courseService.create(course).subscribe({
      next: (created) => {
        console.log('Created course', created.id, form.value);
        this.added.set(created.title);
        this.failed.set(false);
        form.resetForm({ title: '', instructor: '', startDate: '', tuition: 1000, seatsLeft: 20 });
      },
      error: () => this.failed.set(true),
    });
  }
}
