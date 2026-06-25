import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalDetailPage } from './signal-detail.page';

describe('SignalDetailPage', () => {
  let component: SignalDetailPage;
  let fixture: ComponentFixture<SignalDetailPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SignalDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
