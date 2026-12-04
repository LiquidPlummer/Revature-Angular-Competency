import { Component, inject } from '@angular/core';
import { Session } from '../session';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  protected session = inject(Session);
}
