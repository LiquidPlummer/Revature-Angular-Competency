import { Routes } from '@angular/router';
import { AddCourse } from './features/courses/add-course/add-course';
import { CourseList } from './features/courses/course-list/course-list';
import { EditCourse } from './features/courses/edit-course/edit-course';
import { SuggestCourse } from './features/suggest-course/suggest-course';

export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/new', component: AddCourse },
  { path: 'courses/:id/edit', component: EditCourse },
  { path: 'suggest', component: SuggestCourse },
  { path: '**', redirectTo: 'courses' },
];
