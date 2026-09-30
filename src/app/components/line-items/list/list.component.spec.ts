import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule } from '@angular/platform-browser-dynamic/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BrowserAnimationsModule, NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ListComponent } from './list.component';
import { ListService } from '../../../services/list.service';
import { AppMaterialModule } from '../../../modules/app-material.module';
import { UserService } from '../../../services/user.service';
import { VistoolWsService } from '../../../services/vistool-ws.service';
import { ListInternalService } from 'src/app/services/list-internal.service';
import { Observable, of, throwError } from 'rxjs';
import { VistoolUserAdminMock, VistoolUserAdminMockTwo } from 'src/app/test/vistool-user.mock';
import { MockFlexGrid } from 'src/app/test/wijmo-flexgrid.mock';
import { ColumnLayoutInternalService } from 'src/app/services/column-layout-internal.service';
import { ListUtils } from 'src/app/components/line-items/list/list-utils'
import { DetailsSidenavComponent } from './details-sidenav/details-sidenav.component';
import { ColumnPickerComponent } from './column-picker/column-picker.component';
import { ColumnBinding } from 'src/app/models/component-config/column-binding';
import { MessageService } from 'src/app/services/message.service';
import { MatDialog } from '@angular/material/dialog';
import { ColumnLayoutPickerComponent } from './column-layout/column-layout-picker/column-layout-picker.component';
import { HydratedWorkItem } from 'src/app/models/HydratedWorkItem';
import { WebsocketService } from 'src/app/services/websocket.service';
import { ConcurrentEditingTopics } from 'src/app/models/concurrent-editing/ConcurrentEditingTopics';
import { ConcurrentEditingMessage } from 'src/app/models/concurrent-editing/ConcurrentEditingMessage';
import * as wjcGrid from '@grapecity/wijmo.grid';
import {columns} from './columns';
import { Status, statusDataMap } from 'src/app/models/Status';
import * as _ from 'lodash';

const loadMockedWorkItems = (): HydratedWorkItem[] => _.cloneDeep(require('../../../../assets/data/WorkItems.json') as HydratedWorkItem[]);

describe('ListComponent', () => {
  let component: ListComponent;
  let fixture: ComponentFixture<ListComponent>;
  let listServiceSpy: jasmine.SpyObj<ListService>;
  let listInternalServiceSpy: jasmine.SpyObj<ListInternalService>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let webSocketServiceSpy: jasmine.SpyObj<WebsocketService>;
  let columnLayoutInternalServiceSpy: jasmine.SpyObj<ColumnLayoutInternalService>;
  let messageServiceSpy: jasmine.SpyObj<MessageService>;
  let matDialogServiceSpy: jasmine.SpyObj<MatDialog>;
  let columnPickerSpy: jasmine.SpyObj<ColumnPickerComponent>;
  let columnLayoutPickerSpy: jasmine.SpyObj<ColumnLayoutPickerComponent>;
  let mockedWorkItems;
  jasmine.DEFAULT_TIMEOUT_INTERVAL = 10000;

  beforeEach(async () => {
    let listInternalSpy = jasmine.createSpyObj('ListInternalService', ['getPopulatedCollectionView', 'toggleFilter', 'clearState', 'clearWOFieldsFromRow', 'linkWorkOrderAndSave']);
    let listSpy = jasmine.createSpyObj('ListService', ['getWorkOrderNumbers']);
    let userSpy = jasmine.createSpyObj('UserService', ['getCurrentUser', 'getEditableFields']);
    let webSocketSpy = jasmine.createSpyObj('WebsocketService', ['connect', 'disconnect', 'subscribeToTopic', 'publishToTopic']);
    let columnLayoutInternalSpy = jasmine.createSpyObj('ColumnLayoutInternalService', ['getPinnedColumns', 'getColumnLayoutFromLocalStorage', 'saveColumnState']);
    let messageSpy = jasmine.createSpyObj('MessageService', ['showDialog', 'showSnackBar']);
    let matDialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    columnPickerSpy = jasmine.createSpyObj('ColumnPickerComponent', ['initializeColumnPicker']);
    columnLayoutPickerSpy = jasmine.createSpyObj('ColumnLayoutPickerComponent', ['initializeColumnLayoutPicker']);

    spyOn(ListUtils, 'setIsRequiredToFalse').and.stub();
    spyOn(ListUtils, 'triggerFunctionIfColumnChange').and.stub();
    spyOn(ListUtils, 'formatExpediteCallback').and.stub();

    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        BrowserDynamicTestingModule,
        AppMaterialModule,
        BrowserAnimationsModule,
        NoopAnimationsModule,
      ],
      declarations: [ListComponent, DetailsSidenavComponent, ColumnPickerComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        VistoolWsService,
        { provide: ListService, useValue: listSpy },
        { provide: ListInternalService, useValue: listInternalSpy },
        { provide: UserService, useValue: userSpy },
        { provide: WebsocketService, useValue: webSocketSpy },
        { provide: ColumnLayoutInternalService, useValue: columnLayoutInternalSpy },
        { provide: MessageService, useValue: messageSpy },
        { provide: MatDialog, useValue: matDialogSpy },
      ]
    }).compileComponents();

  });

  beforeEach(() => {
    listServiceSpy = TestBed.inject(ListService) as jasmine.SpyObj<ListService>;
    listInternalServiceSpy = TestBed.inject(ListInternalService) as jasmine.SpyObj<ListInternalService>;
    userServiceSpy = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    webSocketServiceSpy = TestBed.inject(WebsocketService) as jasmine.SpyObj<WebsocketService>;
    columnLayoutInternalServiceSpy = TestBed.inject(ColumnLayoutInternalService) as jasmine.SpyObj<ColumnLayoutInternalService>;
    messageServiceSpy = TestBed.inject(MessageService) as jasmine.SpyObj<MessageService>;
    matDialogServiceSpy = TestBed.inject(MatDialog) as jasmine.SpyObj<MatDialog>;

    // Required spies for list.component constructor/ngOnInit
    mockedWorkItems = loadMockedWorkItems();
    let mockedWorkOrderNumbers = require('../../../../assets/data/workOrderNumbers.json')["workOrderNumbers"];
    listInternalServiceSpy.getPopulatedCollectionView.and.returnValue(of(mockedWorkItems));
    listInternalServiceSpy.toggleFilter.and.stub();
    listServiceSpy.getWorkOrderNumbers.and.returnValue(of(mockedWorkOrderNumbers));
    webSocketServiceSpy.subscribeToTopic.and.returnValue(new Observable<any>());
    columnLayoutInternalServiceSpy.getPinnedColumns.and.returnValue(2);
    columnLayoutInternalServiceSpy.getColumnLayoutFromLocalStorage.and.returnValue({});
    messageServiceSpy.showDialog.and.stub();

    fixture = TestBed.createComponent(ListComponent);
    component = fixture.componentInstance;

    // FIXME: Why are we using a MockFlexGrid that doesn't have the full functionality of FlexGrid (and doesn't extend it) instead of using a new FlexGrid that uses the columns and mockWorkItems?
    // @ts-ignore
    component.flex = new MockFlexGrid();
    component.columnPicker = columnPickerSpy;
    component.columnLayoutPicker = columnLayoutPickerSpy;
    component.currentUser = new VistoolUserAdminMock();

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.autocompleteOptions).toBeDefined();
  });

  it('should add callbacks to table events', () => {
    const mockFlex = {
      hostElement: { addEventListener: jasmine.createSpy() },
      updatedLayout: { addHandler: jasmine.createSpy() },
      formatItem: { addHandler: jasmine.createSpy() },
      cellEditEnded: { addHandler: jasmine.createSpy() },
      cellEditEnding: { addHandler: jasmine.createSpy() },
      beginningEdit: { addHandler: jasmine.createSpy() },
      columns: [],
      getColumn: jasmine.createSpy().and.returnValue({ binding: 'TEST' }),
      cells: { getCellData: jasmine.createSpy() },
      collectionView: { items: [] },
      selectedRows: [{ index: 0, collectionView: { currentItem: {} } }],
      refreshRange: jasmine.createSpy()
    };
    component.flex = mockFlex as any;

    const mockFilter = {
      filterChanging: { addHandler: jasmine.createSpy() }
    };
    component.filter = mockFilter as any;

    component.addCallbacksToTableEvents();

    expect(mockFlex.updatedLayout.addHandler).toHaveBeenCalled();
    expect(mockFlex.formatItem.addHandler).toHaveBeenCalled();
    expect(mockFlex.cellEditEnded.addHandler).toHaveBeenCalled();
    expect(mockFlex.cellEditEnding.addHandler).toHaveBeenCalled();
    expect(mockFlex.beginningEdit.addHandler).toHaveBeenCalled();
    expect(mockFilter.filterChanging.addHandler).toHaveBeenCalled();

  });

  it('should open sidebar on row header click', () => {
    spyOn(component.detailsSidenav, 'open').and.stub();

    // @ts-ignore
    spyOn(component.flex, 'hitTest').and.returnValue({ row: 2, panel: 'row_headers' });
    component.clickEventCallback({ eventX: null, eventY: null });

    expect(component.detailsSidenav.open).toHaveBeenCalled();
  });

  it('should update sidebar fields on update layout event', () => {
    spyOn(component.detailsSidenav, 'updateSidenavFields').and.stub();
    component.updatedLayoutCallback(null, null);
    expect(component.detailsSidenav.updateSidenavFields).toHaveBeenCalled();
  });

  it('should set tooltips on cell format', () => {
    let mockArgs = {
      panel: 'column_headers',
      getColumn: () => {
        return { binding: null };
      }
    };

    spyOn(component.headerTooltip, 'setTooltip').and.stub();

    // @ts-ignore
    component.formatItemCallback(component.flex, mockArgs);

    expect(component.headerTooltip.setTooltip).toHaveBeenCalled();
  });

  it('should update sidebar after cell edit ends', () => {
    // open the sidebar
    // @ts-ignore
    spyOn(component.flex, 'hitTest').and.returnValue({ row: 2, panel: 'row_headers' });
    component.clickEventCallback({ eventX: null, eventY: null });

    let rowToChange = component.detailsSidenav.row;

    let mockArgs = {
      row: rowToChange,
      col: 0
    };

    spyOn(component.detailsSidenav, 'updateSidenavFields').and.stub();

    // @ts-ignore
    component.cellEditEndedCallback(component.flex, mockArgs);
    expect(component.detailsSidenav.updateSidenavFields).toHaveBeenCalled();
    // document.getElementsByTagName('div').item(0).remove();
  });

  it('should save column layout', () => {
    component.saveColumnState();
    expect(columnLayoutInternalServiceSpy.saveColumnState).toHaveBeenCalled();
  });

  it('should do nothing on cellEditEnding if the field is not linkedWorkOrder', () => {
    let mockArgs = {
      row: 0,
      col: 0
    };

    spyOn(component.detailsSidenav, 'updateSidenavFields').and.stub();

    // @ts-ignore
    component.cellEditEndingCallback(component.flex, mockArgs);
    expect(listInternalServiceSpy.clearWOFieldsFromRow).not.toHaveBeenCalled();
    expect(component.detailsSidenav.updateSidenavFields).not.toHaveBeenCalled();
  });

  it('should notify the user of successful WO linking on cell edit ending if the WO is valid', () => {
    let mockArgs = {
      row: 0,
      col: 0
    };

    // @ts-ignore
    spyOn(component.flex, 'getColumn').and.returnValue({ binding: ColumnBinding.LINKED_WORK_ORDER });
    spyOn(component.detailsSidenav, 'updateSidenavFields').and.stub();

    // @ts-ignore
    component.flex.activeEditor.value = 'editor value';
    listInternalServiceSpy.linkWorkOrderAndSave.and.returnValue(of(new HydratedWorkItem));

    // @ts-ignore
    component.cellEditEndingCallback(component.flex, mockArgs);
    expect(component.detailsSidenav.updateSidenavFields).toHaveBeenCalled();
    expect(messageServiceSpy.showSnackBar).toHaveBeenCalled();

  });

  it('should clear work order-related fields if the entered WO is invalid', () => {
    let mockArgs = {
      row: 0,
      col: 0
    };

    // @ts-ignore
    spyOn(component.flex, 'getColumn').and.returnValue({ binding: ColumnBinding.LINKED_WORK_ORDER });
    spyOn(component.detailsSidenav, 'updateSidenavFields').and.stub();

    // @ts-ignore
    component.flex.activeEditor.value = 'editor value';
    listInternalServiceSpy.linkWorkOrderAndSave.and.returnValue(throwError({ message: 'test error' }));

    // @ts-ignore
    component.cellEditEndingCallback(component.flex, mockArgs);
    expect(component.detailsSidenav.updateSidenavFields).toHaveBeenCalled();
    expect(listInternalServiceSpy.clearWOFieldsFromRow).toHaveBeenCalled();
  });

  it('should clear WO fields if the WO field will be blank', () => {
    let mockArgs = {
      row: 0,
      col: 0
    };

    // @ts-ignore
    spyOn(component.flex, 'getColumn').and.returnValue({ binding: ColumnBinding.LINKED_WORK_ORDER });

    Object.defineProperty(component.flex, 'activeEditor', { value: null, writable: true, configurable: true });

    // @ts-ignore
    spyOn(component.flex.cells, 'getCellData').and.returnValue("");

    // @ts-ignore
    component.cellEditEndingCallback(component.flex, mockArgs);
    expect(listInternalServiceSpy.clearWOFieldsFromRow).toHaveBeenCalled();
  });


  it('should open a dialog when splitAndSaveWorkItems() is called', () => {
    spyOn(component.flex.cells, 'getCellData').and.returnValue(10);
    component.splitAndSaveWorkItems();
    expect(messageServiceSpy.showDialog).toHaveBeenCalled();
  });

  it('should open a dialog when onExportDisplay() is called', () => {
    component.onExportDisplay();
    expect(matDialogServiceSpy.open).toHaveBeenCalled();
  });

  it('should open a dialog when resolveAndSaveChanges() is called', () => {
    let mockAssocItems = [
      { quantity: 10, parentLineItem: { workAuthorizationNumber: "work auth" } }
    ]

    spyOn(ListUtils, 'getAssociatedItemsByParentID').and.returnValue(mockAssocItems);
    spyOn(ListUtils, 'getQtyDelta').and.returnValue(null);
    component.resolveAndSaveChanges();
    expect(matDialogServiceSpy.open).toHaveBeenCalled();
  });

  it ('should subscribe to websocket when component initializes if user has editing permissions', () => {
    fixture.destroy()
    userServiceSpy.getCurrentUser.and.returnValue(of(new VistoolUserAdminMock()));
    userServiceSpy.getEditableFields.and.returnValue(of(['*']));
    fixture = TestBed.createComponent(ListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(webSocketServiceSpy.connect).toHaveBeenCalled();
    expect(webSocketServiceSpy.subscribeToTopic).toHaveBeenCalledWith(ConcurrentEditingTopics.CONCURRENT_EDIT_START);
    expect(webSocketServiceSpy.subscribeToTopic).toHaveBeenCalledWith(ConcurrentEditingTopics.CONCURRENT_EDIT_END);
    expect(component.subscriptions.length).toEqual(5);
  });


  it ('should not update sidenav if change is for a different work item', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems,
    });
    spyOn(component.detailsSidenav, 'open').and.stub();

    // @ts-ignore
    spyOn(component.flex, 'hitTest').and.returnValue({ row: 2, panel: 'row_headers' });
    component.clickEventCallback({ eventX: null, eventY: null });

    let mockArgs = {
      row: 3,
      col: 0
    };

    spyOn(component.detailsSidenav, 'updateSidenavFields').and.stub();

    // @ts-ignore
    component.cellEditEndedCallback(component.flex, mockArgs);
    expect(component.detailsSidenav.updateSidenavFields).not.toHaveBeenCalled();
    document.getElementsByTagName('div').item(0).remove();
  })

  it ('should set the cell data correctly upon CE message receipt', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems,
    });
    document.body.appendChild(div);
    component.flex.itemsSource._src = mockedWorkItems;
    component.flex.itemsSource.items = mockedWorkItems;
    fixture.detectChanges();

    spyOn<any>(component, '_getDataIndexByWorkItemId').and.returnValue(0);
    spyOn<any>(component, 'clearEditTooltip').and.stub();
    spyOn(component.flex.cells, 'setCellData').and.callThrough();
    spyOn(component.flex, 'refreshRange');
    const workItemId = component.data[0].id;

    const concurrentEditingMessage = new ConcurrentEditingMessage(new VistoolUserAdminMockTwo());
    concurrentEditingMessage.columnBinding = component.columnBindingEnumReverseMapping.get('currentTechnician');
    concurrentEditingMessage.value = "technician75";
    concurrentEditingMessage.workItem = mockedWorkItems[0];
    concurrentEditingMessage.workItemId = workItemId;

    component['_handleEditEndedMessage'](concurrentEditingMessage);
    expect(component['_getDataIndexByWorkItemId']).toHaveBeenCalled();
    expect(component['clearEditTooltip']).toHaveBeenCalled();
    expect(component.flex.itemsSource._src[0].currentTechnician).toEqual(concurrentEditingMessage.value);
    expect(component.flex.refreshRange).toHaveBeenCalled();

    expect(component.flex.cells.getCellData(0, ColumnBinding.CURRENT_TECHNICIAN, true)).toEqual(concurrentEditingMessage.value);
    document.getElementsByTagName('div').item(0).remove();
  })

  it ('should return the correct rowIndex for an existing work item id', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems,
    });
    document.body.appendChild(div);
    component.flex.itemsSource._src = mockedWorkItems;
    fixture.detectChanges();

    const rowIndex = component['_getDataIndexByWorkItemId'](mockedWorkItems[0].id);
    expect(rowIndex).toEqual(0);
    document.getElementsByTagName('div').item(0).remove();
  })

  it ('should return null for the rowIndex if a work item id does not exist', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems,
    });
    document.body.appendChild(div);
    component.flex.itemsSource._src = mockedWorkItems;
    fixture.detectChanges();

    const rowIndex = component['_getDataIndexByWorkItemId'](3000);
    expect(rowIndex).toBeNull();
    document.getElementsByTagName('div').item(0).remove();
  })

  it ('should normalize enum values in concurrent editing messages to prevent save failures', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems,
    });
    document.body.appendChild(div);
    component.flex.itemsSource._src = mockedWorkItems;
    component.flex.itemsSource.items = mockedWorkItems;
    fixture.detectChanges();

    // Set the dataMap on the STATUS column so the normalize method can work
    component.flex.getColumn(ColumnBinding.STATUS).dataMap = statusDataMap;

    // Simulate a concurrent editing message where another user edits the Status field with an enum display value
    const concurrentEditingMessage = new ConcurrentEditingMessage(new VistoolUserAdminMockTwo());
    concurrentEditingMessage.workItemId = mockedWorkItems[0].id;
    concurrentEditingMessage.columnBinding = component.columnBindingEnumReverseMapping.get('status');
    concurrentEditingMessage.value = Status.INPROCESS; // "In Process"

    // Process the message through the handler (which internally normalizes the value)
    component['_handleEditEndedMessage'](concurrentEditingMessage);

    // Verify the stored value is normalized from "In Process" to its underlying enum key ("INPROCESS")
    // This prevents save failures when the observer makes further changes to this work item
    expect(component.flex.itemsSource._src[0][ColumnBinding.STATUS]).toEqual('INPROCESS');

    // Clean up
    document.getElementsByTagName('div').item(0).remove();
  })

  it ('should set the indicator and tooltip correctly', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems,
    });
    document.body.appendChild(div);
    fixture.detectChanges();

    const rowIndex = 0;
    const concurrentEditingMessage = new ConcurrentEditingMessage(new VistoolUserAdminMock);
    concurrentEditingMessage.columnBinding = component.columnBindingEnumReverseMapping.get('status');
    concurrentEditingMessage.value = Status.INPROCESS;
    concurrentEditingMessage.workItem = mockedWorkItems[0];
    concurrentEditingMessage.workItemId = mockedWorkItems[0].id;

    const colIndex = component.flex.getColumn(ColumnBinding.STATUS).index;
    component.flex.scrollIntoView(rowIndex, colIndex, true);
    expect(component.flex.cells.viewRange.containsColumn(colIndex)).toBeTrue();
    component['setEditTooltip'](concurrentEditingMessage, rowIndex);

    const cellElement = component.flex.cells.getCellElement(rowIndex, ColumnBinding.STATUS);
    expect(cellElement.classList).toContain('concurrent-editing-tooltip');
    expect(cellElement.classList).toContain('concurrent-editing-borders');
    expect(cellElement.classList).not.toContain('normal-cell-borders');
    expect(cellElement.hasChildNodes()).toBeTrue();
    expect(cellElement.children[0]).toBeInstanceOf(HTMLSpanElement);
    document.getElementsByTagName('div').item(0).remove();
  })

  it ('should remove the indicator and tooltip correctly', () => {
    let div = document.createElement('div');
    component.flex = new wjcGrid.FlexGrid(div, {
      columns: columns,
      itemsSource: mockedWorkItems
    });
    document.body.appendChild(div);
    fixture.detectChanges();


    const rowIndex = 0;
    const concurrentEditingMessage = new ConcurrentEditingMessage(new VistoolUserAdminMock);
    concurrentEditingMessage.columnBinding = component.columnBindingEnumReverseMapping.get('status');
    concurrentEditingMessage.value = Status.INPROCESS;
    concurrentEditingMessage.workItem = mockedWorkItems[0];
    concurrentEditingMessage.workItemId = mockedWorkItems[0].id;

    // set the tooltip and confirm is set correctly.
    const colIndex = component.flex.getColumn(ColumnBinding.STATUS).index;
    component.flex.scrollIntoView(rowIndex, colIndex, true);
    expect(component.flex.cells.viewRange.containsColumn(colIndex)).toBeTrue();
    component['setEditTooltip'](concurrentEditingMessage, rowIndex);
    const cellElement1 = component.flex.cells.getCellElement(rowIndex, ColumnBinding.STATUS);
    expect(cellElement1.classList).toContain('concurrent-editing-tooltip');
    expect(cellElement1.classList).toContain('concurrent-editing-borders');
    expect(cellElement1.children.length).toEqual(1);

    // clear the tooltip and confirm is cleared correctly
    component['clearEditTooltip'](concurrentEditingMessage, rowIndex);
    const cellElement2 = component.flex.cells.getCellElement(rowIndex, ColumnBinding.STATUS);
    expect(cellElement2.classList).not.toContain('concurrent-editing-tooltip');
    expect(cellElement2.classList).not.toContain('concurrent-editing-borders');
    expect(cellElement2.classList).toContain('normal-cell-borders');
    expect(cellElement2.children.length).toEqual(0);

    document.getElementsByTagName('div').item(0).remove();
  })
});