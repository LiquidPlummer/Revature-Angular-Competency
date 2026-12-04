import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Session } from '../session';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  returnUrl = input<string>();

  private session = inject(Session);
  private router = inject(Router);

  protected logIn() {
    this.session.logIn();
    this.router.navigateByUrl(this.returnUrl() ?? '/');
  }
}
