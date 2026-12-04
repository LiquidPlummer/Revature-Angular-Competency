import { Routes } from '@angular/router';
import { CourseDetail } from './features/courses/course-detail/course-detail';
import { CourseList } from './features/courses/course-list/course-list';
import { MyCourses } from './features/enrollments/my-courses/my-courses';
import { adminGuard } from './features/session/admin-guard';
import { Login } from './features/session/login/login';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: 'my-courses', component: MyCourses },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes),
  },
  { path: 'help', loadComponent: () => import('./features/help/help').then((m) => m.Help) },
  { path: 'login', component: Login },
  { path: '**', component: NotFound },
];
