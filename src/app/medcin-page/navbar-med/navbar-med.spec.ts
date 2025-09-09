import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarMed } from './navbar-med';

describe('NavbarMed', () => {
  let component: NavbarMed;
  let fixture: ComponentFixture<NavbarMed>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarMed]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavbarMed);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
