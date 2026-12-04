import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPane } from './search-pane';

describe('SearchPane', () => {
  let component: SearchPane;
  let fixture: ComponentFixture<SearchPane>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchPane],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchPane);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
