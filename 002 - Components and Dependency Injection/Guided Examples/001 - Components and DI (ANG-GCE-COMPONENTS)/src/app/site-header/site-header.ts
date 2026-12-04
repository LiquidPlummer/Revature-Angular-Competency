import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-site-header',
  styles: `
    .site-header {
      padding: 1rem 0;
      border-bottom: 1px solid #ccc;
      font-weight: bold;
    }
  `,
  template: `<header class="site-header">Training Portal</header>`,
})
export class SiteHeader {}
