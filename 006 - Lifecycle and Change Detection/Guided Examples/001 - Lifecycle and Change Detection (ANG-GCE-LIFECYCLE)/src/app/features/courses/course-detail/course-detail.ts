import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  AfterViewInit,
  Component,
  DestroyRef,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { Catalog } from '../catalog';
import { Course } from '../course';
import { SeatStatus } from '../seat-status/seat-status';

@Component({
  imports: [CurrencyPipe, DatePipe, SeatStatus],
  selector: 'app-course-detail',
  styleUrl: './course-detail.css',
  templateUrl: './course-detail.html',
})
export class CourseDetail implements OnInit, AfterViewInit, OnDestroy {
  courseId = input.required<number>();

  private catalog = inject(Catalog);
  private destroyRef = inject(DestroyRef);

  protected course = signal<Course | undefined>(undefined);
  protected secondsOpen = signal(0);

  constructor() {
    console.log('CourseDetail: constructor');
  }

  ngOnInit() {
    console.log(`CourseDetail: ngOnInit, courseId is ${this.courseId()}`);
    console.log(`  title in the DOM yet? ${this.titleIsRendered()}`);
    this.course.set(this.catalog.find(this.courseId()));

    const timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
    this.destroyRef.onDestroy(() => {
      clearInterval(timerId);
      console.log('CourseDetail: DestroyRef callback, timer stopped');
    });
  }

  ngAfterViewInit() {
    console.log('CourseDetail: ngAfterViewInit');
    console.log(`  title in the DOM yet? ${this.titleIsRendered()}`);
  }

  ngOnDestroy() {
    console.log('CourseDetail: ngOnDestroy');
  }

  protected takeSeat() {
    this.course.update((course) => course && { ...course, seatsLeft: course.seatsLeft - 1 });
  }

  private titleIsRendered() {
    return document.querySelector('app-course-detail h2') !== null;
  }
}
