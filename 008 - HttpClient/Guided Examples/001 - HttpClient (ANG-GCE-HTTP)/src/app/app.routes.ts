import { Routes } from '@angular/router';
import { CourseDetail } from './features/courses/course-detail/course-detail';
import { CourseList } from './features/courses/course-list/course-list';
import { Account } from './features/session/account/account';

export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: 'account', component: Account },
  { path: '**', redirectTo: 'courses' },
];
