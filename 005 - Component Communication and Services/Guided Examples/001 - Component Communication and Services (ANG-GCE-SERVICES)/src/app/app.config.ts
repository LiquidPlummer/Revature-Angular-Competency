import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { CATALOG_CONFIG } from './catalog-config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: CATALOG_CONFIG, useValue: { term: 'Spring 2027', maxSeatsPerEnrollment: 4 } },
  ],
};
