import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrearSignalPage } from './crear-signal.page';

describe('CrearSignalPage', () => {
  let component: CrearSignalPage;
  let fixture: ComponentFixture<CrearSignalPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CrearSignalPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
