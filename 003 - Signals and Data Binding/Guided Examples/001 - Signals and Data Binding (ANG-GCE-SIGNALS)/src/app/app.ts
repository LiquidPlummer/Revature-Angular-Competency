import { Component } from '@angular/core';
import { PlainCountdown } from './features/countdown/plain-countdown/plain-countdown';
import { SignalCountdown } from './features/countdown/signal-countdown/signal-countdown';
import { CourseDetail } from './features/courses/course-detail/course-detail';
import { EnrollForm } from './features/courses/enroll-form/enroll-form';

@Component({
  imports: [PlainCountdown, SignalCountdown, CourseDetail, EnrollForm],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
