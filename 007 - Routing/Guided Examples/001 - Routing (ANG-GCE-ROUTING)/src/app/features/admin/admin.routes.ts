import { Routes } from '@angular/router';
import { AdminLayout } from './admin-layout/admin-layout';
import { ManageCourses } from './manage-courses/manage-courses';
import { ManageInstructors } from './manage-instructors/manage-instructors';

export const adminRoutes: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', redirectTo: 'courses', pathMatch: 'full' },
      { path: 'courses', component: ManageCourses },
      { path: 'instructors', component: ManageInstructors },
    ],
  },
];
