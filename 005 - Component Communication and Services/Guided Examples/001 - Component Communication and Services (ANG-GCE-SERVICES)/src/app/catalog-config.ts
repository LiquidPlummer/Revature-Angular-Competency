import { InjectionToken } from '@angular/core';

export interface CatalogConfig {
  term: string;
  maxSeatsPerEnrollment: number;
}

export const CATALOG_CONFIG = new InjectionToken<CatalogConfig>('catalog config', {
  factory: () => ({ term: 'Upcoming Term', maxSeatsPerEnrollment: 2 }),
});
