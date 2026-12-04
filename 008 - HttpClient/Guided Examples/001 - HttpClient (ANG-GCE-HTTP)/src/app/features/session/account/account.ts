import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { Session } from '../session';

@Component({
  imports: [AsyncPipe],
  selector: 'app-account',
  styleUrl: './account.css',
  templateUrl: './account.html',
})
export class Account {
  private session = inject(Session);

  protected status$ = this.session.me().pipe(
    map((me) => `Signed in as ${me.name}. The server received "${me.authorization}".`),
    catchError((error: HttpErrorResponse) =>
      of(
        error.status === 0
          ? 'The server is not responding.'
          : `Not signed in: the server responded ${error.status}.`,
      ),
    ),
  );
}
