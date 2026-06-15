import { DragDropModule } from '@angular/cdk/drag-drop';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { PickAndPlaceComponent } from './pick-and-place.component';
import {AppModule} from '../../modules/app.module';
import {AppMaterialModule} from '../../modules/app-material.module';

describe('PickAndPlaceComponent', () => {
  let component: PickAndPlaceComponent;
  let fixture: ComponentFixture<PickAndPlaceComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PickAndPlaceComponent ],
      imports: [
        NoopAnimationsModule,
        DragDropModule,
        AppModule,
        AppMaterialModule,
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PickAndPlaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should compile', () => {
    expect(component).toBeTruthy();
  });
});
