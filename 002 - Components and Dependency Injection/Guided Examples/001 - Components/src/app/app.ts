import { Component } from '@angular/core';
import { SiteHeader } from './site-header/site-header';
import { Featured } from './features/courses/featured/featured';

@Component({
  imports: [SiteHeader, Featured],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
