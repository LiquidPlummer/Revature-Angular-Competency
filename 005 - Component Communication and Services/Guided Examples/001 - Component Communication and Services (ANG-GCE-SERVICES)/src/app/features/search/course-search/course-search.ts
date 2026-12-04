import { Component, computed, inject } from '@angular/core';
import { CATALOG } from '../../courses/catalog-data';
import { SearchBox } from '../search-box/search-box';
import { SearchState } from '../search-state';

@Component({
  imports: [SearchBox],
  providers: [SearchState],
  selector: 'app-course-search',
  styleUrl: './course-search.css',
  templateUrl: './course-search.html',
})
export class CourseSearch {
  protected search = inject(SearchState);

  protected matches = computed(() => {
    const term = this.search.term().trim().toLowerCase();
    return term ? CATALOG.filter((course) => course.title.toLowerCase().includes(term)) : [];
  });
}
