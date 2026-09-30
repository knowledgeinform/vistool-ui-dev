import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { BrowserAnimationsModule, NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { ColumnLayoutInternalService } from 'src/app/services/column-layout-internal.service';
import { ColumnLayoutService } from 'src/app/services/column-layout.service';
import { MessageService } from 'src/app/services/message.service';
import { UserService } from 'src/app/services/user.service';
import { VistoolWsService } from 'src/app/services/vistool-ws.service';

import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatSelectHarness } from '@angular/material/select/testing';
import { ColumnLayout } from 'src/app/models/ColumnLayout';
import { ColumnLayoutPickerComponent } from './column-layout-picker.component';
import { ColumnBinding } from '../../../../../models/component-config/column-binding';
import { statusDataMap } from '../../../../../models/Status';
import { kitValueArray } from '../../../../../models/kit.enum';
import { loadingPrioritiesMap } from '../../../../../models/loading-priorities';
import { workOrderExistsStatusMap } from '../../../../../models/WorkOrderExists';
import { VistoolUserRoleNames } from '../../../../../models/vistooluser/VisToolUserRole';
import { ListComponent } from '../../list.component';
import { AppMaterialModule } from '../../../../../modules/app-material.module';
import { ColumnPickerComponent } from '../../column-picker/column-picker.component';
import { DetailsSidenavComponent } from '../../details-sidenav/details-sidenav.component';
import { AppModule } from '../../../../../modules/app.module';
import { VisToolUser } from '../../../../../models/vistooluser/VistoolUser';


describe('ColumnLayoutPickerComponent', () => {
  let component: ColumnLayoutPickerComponent;
  let fixture: ComponentFixture<ColumnLayoutPickerComponent>;
  let loader: HarnessLoader;
  let columnLayoutServiceSpy: jasmine.SpyObj<ColumnLayoutService>; // This is the spy.
  let columnLayoutInternalService: jasmine.SpyObj<ColumnLayoutInternalService>;
  let columnLayouts;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  jasmine.DEFAULT_TIMEOUT_INTERVAL = 30000;


  beforeEach(async () => {
    // This is the injectable that will be included in the providers.
    const columnLayoutSpy = jasmine.createSpyObj('ColumnLayoutService', ['getColumnLayoutsByUsername', 'getColumnLayoutsByVisibility']);
    let userSpy = jasmine.createSpyObj('UserService', ['getCurrentUser', 'getEditableFields']);
    const columnLayoutInternalSpy = jasmine.createSpyObj('ColumnLayoutInternalService', ['getColumnLayouts']);
    await TestBed.configureTestingModule({
      imports: [
        AppModule,
        HttpClientTestingModule,
        MatSelectModule,
        NoopAnimationsModule,
        BrowserAnimationsModule,
        ReactiveFormsModule,
        AppMaterialModule,
      ],
      declarations: [ListComponent, ColumnLayoutPickerComponent, ColumnPickerComponent, DetailsSidenavComponent],
      providers: [
        VistoolWsService,
        { provide: UserService, useValue: userSpy },
        { provide: ColumnLayoutService, useValue: columnLayoutSpy },
        { provide: MessageService, useValue: {} },
        { provide: ColumnLayoutInternalService, useValue: columnLayoutInternalSpy}
      ]
    })
      .compileComponents();

    userServiceSpy = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    userServiceSpy.getCurrentUser.and.returnValue(of({
      role: {
        roleName: VistoolUserRoleNames.VIEWER,
        canComment: true,
        canEdit: true,
        isAdmin: true
      },
      vistoolUserRole: VistoolUserRoleNames.VIEWER,
      asDTO: {},
      loadPropsFrom: {},
      loadFromDTO: {}
    } as VisToolUser));
    userServiceSpy.getEditableFields.and.returnValue(of(['*']));
    columnLayoutInternalService = TestBed.inject(ColumnLayoutInternalService) as jasmine.SpyObj<ColumnLayoutInternalService>;
    columnLayoutServiceSpy = TestBed.inject(ColumnLayoutService) as jasmine.SpyObj<ColumnLayoutService>;
    columnLayouts = require('../../../../../../assets/data/seedColumnLayouts.json');
    columnLayoutServiceSpy.getColumnLayoutsByUsername.and.returnValue(of(columnLayouts as ColumnLayout[]));
    columnLayoutServiceSpy.getColumnLayoutsByVisibility.and.returnValue(of(columnLayouts as ColumnLayout[]));
    columnLayoutInternalService.getColumnLayouts.and.returnValue(of(columnLayouts));
  });

  beforeEach(async () => {
    const parentFixture = TestBed.createComponent(ListComponent);
    fixture = TestBed.createComponent(ColumnLayoutPickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    loader = TestbedHarnessEnvironment.loader(fixture);
    component.flex = parentFixture.componentInstance.flex;
    component.filter = parentFixture.componentInstance.filter;
    component.initializeColumnLayoutPicker();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it should load mock column layouts
  it('should load columnLayoutPicker control', async () => {
    expect(component.columnLayoutFormControl).toBeDefined();
  });

  it('should load all select', async () => {
    const result = await loader.getAllHarnesses(MatSelectHarness);
    expect(result.length).toBe(1);
  });

  //NOTE: This test is commented out because as it stands it does not work.
  // For some reason the select is not populating and it is unclear to me why.

  // it('should have > 0 in the dropdown', async () => {
  //   component.columnLayoutFormControl.enable();
  //   let opts: MatOption[] = [];
  //   columnLayouts.forEach( (colLayout) => {
  //     let opt: ElementRef  = new ElementRef(`<mat-option value="${colLayout.columnLayoutJson}">${colLayout.name}</mat-option>`);
  //     opts.push(new MatOption(opt,  null, component.matSelect, null));
  //     component.matSelect.options.map( (item) => {
  //       return new MatOption(opt,  null, component.matSelect, null);
  //     });
  //   });
  //   // console.log(opts);
  //    const select = await loader.getHarness<MatSelectHarness>(MatSelectHarness);
  //   // const options = await loader.getHarness<MatOptionHarness>(MatOptionHarness);
  //   // (await select.getOptions()).push(opts as MatOptionHarness);
  //   // await (await select.host()).click();

  //   const actual = (await select.getOptions()).length;
  //   console.log(actual);
  //   // expect(actual).toBeGreaterThan(0);
  // });

  it('should be able to be enabled and disabled', async () => {
    // Mock flex and filter to prevent null errors in updateColumnLayout()
    component.flex = {
      columnLayout: '',
      getColumn: (binding: any) => {
        // Return a mock column object for any binding to prevent null errors
        return {
          dataMap: null,
          binding: binding,
        };
      },
      columnHeaders: {
        columns: [],
        getCellElement: jasmine.createSpy().and.returnValue(null)
      },
      refreshRange: jasmine.createSpy()
    } as any;

    component.filter = {
      filterDefinition: null
    } as any;

    // Set a valid column layout value so updateColumnLayout doesn't throw
    component.columnLayoutFormControl.setValue({
      columnLayoutJson: '["STATUS","DESCRIPTION"]'
    } as any);

    // Enable it
    component.columnLayoutFormControl.enable();
    fixture.detectChanges();
    expect(component.columnLayoutFormControl.disabled).toBe(false);

    // Disable it
    component.columnLayoutFormControl.disable();
    fixture.detectChanges();
    expect(component.columnLayoutFormControl.disabled).toBe(true);
  });

  it('should update column layout', () => {
    // Create a map to store mock columns - otherwise, the test can sometimes fail
    const mockColumns = new Map();

    // Initialize mock columns for all required bindings
    [ColumnBinding.STATUS, ColumnBinding.EEE_KIT, ColumnBinding.MECH_KIT,
     ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES, ColumnBinding.WORK_ORDER_EXISTS].forEach(binding => {
      mockColumns.set(binding, {
        dataMap: null,
        binding: binding
      });
    });

    // Mock flex and filter to prevent null errors
    component.flex = {
      columnLayout: '',
      getColumn: (binding: any) => {
        return mockColumns.get(binding) || null;
      },
      columnHeaders: {
        columns: [],
        getCellElement: jasmine.createSpy().and.returnValue(null)
      },
      refreshRange: jasmine.createSpy()
    } as any;

    component.filter = {
      filterDefinition: null
    } as any;

    component.columnLayoutFormControl.enable();
    component.columnLayoutFormControl.setValue(component.columnLayouts[0]);
    component.updateColumnLayout();

    expect(component.flex.columnLayout === columnLayouts[0].columnLayoutJson).toEqual(true);
    expect(component.flex.getColumn(ColumnBinding.STATUS).dataMap).toBe(statusDataMap);
    expect(component.flex.getColumn(ColumnBinding.EEE_KIT).dataMap).toBe(kitValueArray);
    expect(component.flex.getColumn(ColumnBinding.MECH_KIT).dataMap).toBe(kitValueArray);
    expect(component.flex.getColumn(ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES).dataMap).toBe(loadingPrioritiesMap);
    expect(component.flex.getColumn(ColumnBinding.WORK_ORDER_EXISTS).dataMap).toBe(workOrderExistsStatusMap);
  });

  it('should retain filters when column layout is updated', () => {
    // Create a map to store mock columns - otherwise, test can sometimes fail
    const mockColumns = new Map();

    // Initialize mock columns for all required bindings
    [ColumnBinding.STATUS, ColumnBinding.EEE_KIT, ColumnBinding.MECH_KIT,
     ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES, ColumnBinding.WORK_ORDER_EXISTS].forEach(binding => {
      mockColumns.set(binding, {
        dataMap: null,
        binding: binding
      });
    });

    // Mock flex and filter to prevent null errors
    component.flex = {
      columnLayout: '',
      getColumn: (binding: any) => {
        return mockColumns.get(binding) || null;
      },
      columnHeaders: {
        columns: [],
        getCellElement: jasmine.createSpy().and.returnValue(null)
      },
      refreshRange: jasmine.createSpy()
    } as any;

    component.filter = {
      filterDefinition: 'test-filter-definition'
    } as any;

    const expectedFilter = component.filter;
    component.columnLayoutFormControl.setValue(columnLayouts[0]);
    component.updateColumnLayout();

    expect(component.filter.filterDefinition).toBe(expectedFilter.filterDefinition);
  });
});
