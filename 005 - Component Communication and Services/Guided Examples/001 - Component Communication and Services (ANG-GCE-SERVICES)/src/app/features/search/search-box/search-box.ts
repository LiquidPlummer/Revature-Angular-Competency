import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SearchState } from '../search-state';

@Component({
  imports: [FormsModule],
  selector: 'app-search-box',
  styleUrl: './search-box.css',
  templateUrl: './search-box.html',
})
export class SearchBox {
  protected search = inject(SearchState);
}
