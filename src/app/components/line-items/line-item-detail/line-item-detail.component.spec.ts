import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import { LineItemDetailComponent } from './line-item-detail.component';
import {AppMaterialModule} from '../../../modules/app-material.module';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('LineItemDetailComponent', () => {
  let component: LineItemDetailComponent;
  let fixture: ComponentFixture<LineItemDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppMaterialModule, NoopAnimationsModule],
      declarations: [ LineItemDetailComponent ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LineItemDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
