import { Routes } from '@angular/router';
import { Admin } from './admin/admin';
import { CatalogPage } from './catalog-page/catalog-page';
import { Login } from './login/login';

export const routes: Routes = [
  { path: '', redirectTo: 'catalog', pathMatch: 'full' },
  { path: 'catalog', component: CatalogPage },
  { path: 'admin', component: Admin },
  { path: 'login', component: Login },
];
