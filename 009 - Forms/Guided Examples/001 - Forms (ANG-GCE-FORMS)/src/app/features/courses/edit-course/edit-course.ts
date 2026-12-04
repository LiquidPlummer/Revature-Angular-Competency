import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Course } from '../course';
import { CourseService } from '../course-service';
import { notAllCaps } from '../not-all-caps';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-edit-course',
  styleUrl: './edit-course.css',
  templateUrl: './edit-course.html',
})
export class EditCourse implements OnInit {
  id = input.required<string>();

  private courseService = inject(CourseService);
  private fb = inject(FormBuilder);

  protected course = signal<Course | undefined>(undefined);
  protected message = signal('');

  protected courseForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), notAllCaps]],
    instructor: ['', [Validators.required]],
    tuition: [0, [Validators.required, Validators.min(0)]],
    seatsLeft: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit() {
    this.courseService.getById(Number(this.id())).subscribe({
      next: (course) => {
        this.course.set(course);
        this.courseForm.reset(course);
      },
      error: () => this.message.set('Could not load this course.'),
    });
  }

  protected undo() {
    const course = this.course();
    if (course) {
      this.courseForm.reset(course);
      this.message.set('');
    }
  }

  protected save() {
    const course = this.course();
    if (!course) {
      return;
    }
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      this.message.set('Fix the fields marked in red, then save again.');
      return;
    }

    const updated: Course = { ...course, ...this.courseForm.getRawValue() };
    this.courseService.update(updated).subscribe((saved) => {
      this.course.set(saved);
      this.courseForm.reset(saved);
      this.message.set('Saved.');
    });
  }
}
