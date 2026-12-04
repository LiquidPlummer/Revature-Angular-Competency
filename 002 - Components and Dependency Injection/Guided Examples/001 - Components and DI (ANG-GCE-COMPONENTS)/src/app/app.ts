import { Component } from '@angular/core';
import { SiteHeader } from './site-header/site-header';
import { FeaturedCourse } from './features/courses/featured-course/featured-course';
import { Card } from './shared/card/card';

@Component({
  imports: [SiteHeader, FeaturedCourse, Card],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
