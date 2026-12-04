import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

export interface Me {
  name: string;
  authorization: string;
}

@Service()
export class Session {
  private http = inject(HttpClient);
  private currentToken = signal<string | null>(null);

  readonly token = this.currentToken.asReadonly();

  logIn() {
    this.currentToken.set('demo-token');
  }

  logOut() {
    this.currentToken.set(null);
  }

  me() {
    return this.http.get<Me>('http://localhost:8080/api/me');
  }
}
