import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HeaderComponent } from '../shared/header/header.component';
import { AppComponent } from './app.component';
import {AppMaterialModule} from '../../modules/app-material.module';
import {BrowserTestingModule} from '@angular/platform-browser/testing';
import {AppModule} from '../../modules/app.module';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrowserTestingModule, HttpClientTestingModule, AppModule, AppMaterialModule, RouterTestingModule],
      declarations: [AppComponent, HeaderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
