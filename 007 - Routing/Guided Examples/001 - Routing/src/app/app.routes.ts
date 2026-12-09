import { Routes } from '@angular/router';
import { AdminLayout } from './features/admin/admin-layout/admin-layout';
import { ManageCourses } from './features/admin/manage-courses/manage-courses';
import { ManageInstructors } from './features/admin/manage-instructors/manage-instructors';
import { CourseDetail } from './features/courses/course-detail/course-detail';
import { CourseList } from './features/courses/course-list/course-list';
import { MyCourses } from './features/enrollments/my-courses/my-courses';
import { Help } from './features/help/help';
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
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'courses', pathMatch: 'full' },
      { path: 'courses', component: ManageCourses },
      { path: 'instructors', component: ManageInstructors },
    ],
  },
  { path: 'help', component: Help, outlet: 'aside' },
  { path: 'login', component: Login },
  { path: '**', component: NotFound },
];
