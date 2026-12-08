import { Component } from '@angular/core';
import { SiteHeader } from './site-header/site-header';
import { Featured } from './features/courses/featured/featured';
import { Card } from './shared/card/card';

@Component({
  imports: [SiteHeader, Featured, Card],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {


}
