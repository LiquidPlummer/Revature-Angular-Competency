import { Component, computed, inject } from '@angular/core';
import { CATALOG } from '../../courses/catalog-data';
import { Card } from '../../../shared/card/card';
import { SearchBox } from '../search-box/search-box';
import { SearchState } from '../search-state';

@Component({
  imports: [Card, SearchBox],
  providers: [SearchState],
  selector: 'app-search-pane',
  styleUrl: './search-pane.css',
  templateUrl: './search-pane.html',
})
export class SearchPane {
  protected search = inject(SearchState);

  protected matches = computed(() => {
    const term = this.search.term().trim().toLowerCase();
    return term ? CATALOG.filter((course) => course.title.toLowerCase().includes(term)) : [];
  });
}
