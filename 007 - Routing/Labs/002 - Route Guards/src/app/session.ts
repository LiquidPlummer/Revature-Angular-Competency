import { Service, signal } from '@angular/core';

@Service()
export class Session {
  private loggedIn = signal(false);

  readonly isLoggedIn = this.loggedIn.asReadonly();

  logIn() {
    this.loggedIn.set(true);
  }

  logOut() {
    this.loggedIn.set(false);
  }
}
