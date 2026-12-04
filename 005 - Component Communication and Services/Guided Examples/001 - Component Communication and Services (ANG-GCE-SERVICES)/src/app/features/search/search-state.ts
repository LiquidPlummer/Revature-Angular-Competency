import { Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class SearchState {
  private searchTerm = signal('');

  readonly term = this.searchTerm.asReadonly();
  readonly id = Math.floor(Math.random() * 9000) + 1000;

  setTerm(term: string) {
    this.searchTerm.set(term);
  }
}
