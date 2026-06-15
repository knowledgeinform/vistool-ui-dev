import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HeaderComponent } from './header.component';
import {AppModule} from '../../../modules/app.module';
import {AppMaterialModule} from '../../../modules/app-material.module';
import {VistoolUserAdminMock} from '../../../test/vistool-user.mock';
import { of } from 'rxjs';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule, AppMaterialModule, HttpClientTestingModule, RouterTestingModule],
      declarations: [HeaderComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    spyOn(component.userService, 'getCurrentUser').and.returnValue(of(new VistoolUserAdminMock()));
    fixture.detectChanges();

  });

  it(`should have as title 'VisTool'`, () => {
    const app = fixture.componentInstance;
    expect(app.title).toEqual('VisTool');
  });

  it('should render title', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('h3[name="title"]').textContent).toContain(
      'VisTool'
    );
  });
});
