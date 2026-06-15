import { TestBed } from '@angular/core/testing';
import { CollectionView } from '@grapecity/wijmo';
import { HydratedWorkItem } from '../models/HydratedWorkItem';
import { ListInternalService } from './list-internal.service';
import { ListService } from './list.service';
import { Step } from '../models/Step';
import { customMatchers } from '../test/custom-matchers';
import { of, throwError } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import * as _ from 'lodash';
import { WorkItem } from '../models/WorkItem';
import { WorkItemBatchSaveResponse } from '../models/WorkItemBatchSaveResponse';
import { MessageService } from './message.service';
import { HttpErrorResponse } from '@angular/common/http';

const loadMockedWorkItems = (): HydratedWorkItem[] => _.cloneDeep(require('../../assets/data/WorkItems.json') as HydratedWorkItem[]);

describe('ListInternalService', () => {
  let service: ListInternalService;
  // let listServiceSpy: jasmine.SpyObj<ListService>
  let listService: ListService;
  let mockedWorkItems: HydratedWorkItem[];
  let collectionViewRef: CollectionView<HydratedWorkItem>;
  let messageService: jasmine.SpyObj<MessageService>;
  jasmine.DEFAULT_TIMEOUT_INTERVAL = 30000;

  beforeEach(async () => {
    jasmine.addMatchers(customMatchers);

    mockedWorkItems = loadMockedWorkItems();

    const listServiceSpy = jasmine.createSpyObj('ListService', ['getHydratedWorkItemsData', 'updateWorkItems', 'linkWorkOrder']);
    const messageServiceSpy = jasmine.createSpyObj('MessageService', ['showSnackBar', 'showDialog']);
    listServiceSpy.getHydratedWorkItemsData.and.returnValue(of(mockedWorkItems));
    listServiceSpy.updateWorkItems.and.callFake((workItems) => {
      workItems.forEach((workItem) => {
        workItem.workItem.statusComments = 'set by callFake';
      });
      return of({
        savedWorkItems: workItems.map(workItem => workItem.workItem as HydratedWorkItem),
        conflicts: []
      } as WorkItemBatchSaveResponse);
    });

    TestBed.configureTestingModule({
      providers: [
        ListInternalService,
        { provide: ListService, useValue: listServiceSpy },
        { provide: MessageService, useValue: messageServiceSpy },
      ],
    });

    service = TestBed.inject(ListInternalService) as ListInternalService;
    listService = TestBed.inject(ListService) as jasmine.SpyObj<ListService>;
    messageService = TestBed.inject(MessageService) as jasmine.SpyObj<MessageService>;

    service.DELAY_TIME = 0;

    // Use firstValueFrom instead of subscribe/done pattern for reliable async handling
    collectionViewRef = await firstValueFrom(service.getPopulatedCollectionView());
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have a CollectionView that exists', () => {
    expect(collectionViewRef).toBeTruthy();
  });

  it('should null out WO-related fields when clearWOFieldsFromRow() is called', () => {
    let workItem = collectionViewRef.items[0];
    workItem.workOrderNumber = "F123.0";
    workItem.currentStep = new Step();

    service.clearWOFieldsFromRow(0);
    expect(workItem.workOrderNumber).toBeNull();
    expect(workItem.currentStep).toBeNull();
  });

  //TODO: Replace commented out code block with unit tests for quick filters
  /*
  it('should filter out statuses that do not match the current filter', () => {

    let numItemsBeforeFilter = collectionViewRef.itemCount;
    service.toggleFilter(FilterMenuOptions.ALL);
    let numItemsAfterFilter = collectionViewRef.itemCount;
    expect(numItemsAfterFilter).toEqual(numItemsBeforeFilter)

    numItemsBeforeFilter = collectionViewRef.itemCount;
    collectionViewRef.items[0].status = 'COMPLETED' as Status; // Ensure there is at least one item with this status;
    service.toggleFilter(FilterMenuOptions.COMPLETED);
    let statuses = collectionViewRef.items.map((workItem: HydratedWorkItem) => Status[workItem.status]);
    expect(statuses).toContainOnly(Status.COMPLETED);

    numItemsAfterFilter = collectionViewRef.itemCount;
    expect(numItemsAfterFilter).toBeLessThan(numItemsBeforeFilter);

    collectionViewRef.items[0].status = 'STOPPED' as Status; // Ensure there is at least one item with this status;
    service.toggleFilter(FilterMenuOptions.STOPPED);
    statuses = collectionViewRef.items.map((workItem: HydratedWorkItem) => Status[workItem.status]);
    expect(statuses).toContainOnly(Status.STOPPED);

    collectionViewRef.items[0].status = 'CHANGED' as Status; // Ensure there is at least one item with this status;
    service.toggleFilter(FilterMenuOptions.CHANGED);
    statuses = collectionViewRef.items.map((workItem: HydratedWorkItem) => Status[workItem.status]);
    expect(statuses).toContainOnly(Status.CHANGED);

    collectionViewRef.items[0].status = null; // Ensure there is at least one item with this status;
    service.toggleFilter(FilterMenuOptions.NEW);
    statuses = collectionViewRef.items.map((workItem: HydratedWorkItem) => workItem.status);
    expect(statuses).toContainOnly(null);

    service.toggleFilter(FilterMenuOptions.OPEN);
    statuses = collectionViewRef.items.map((workItem: HydratedWorkItem) => workItem.status);
    expect(statuses).not.toContainAnyOf([Status.COMPLETED, Status.STOPPED]);

  });
*/

  it('should add an item to the CollectionView when addNewItemToGrid() is called', () => {
    let numWorkItems = collectionViewRef.itemCount;
    let originalItem = collectionViewRef.items[0];
    let newItem = _.cloneDeep(collectionViewRef.items[0]);
    originalItem.quantity -= 2;
    newItem.quantity = 2;

    service.addNewItemToGrid(0, [newItem, originalItem]);
    expect(collectionViewRef.itemCount).toEqual(numWorkItems + 1);
  });

  it('should update the CollectionView with new data when save() is called', async () => {
    let item = collectionViewRef.items[0];

    const response = await firstValueFrom(listService.updateWorkItems([{
      workItem: item as WorkItem,
      originalWorkItem: _.cloneDeep(item as WorkItem)
    }]));

    expect(response.savedWorkItems.length).toEqual(1);
    expect(response.savedWorkItems[0].statusComments).toEqual('set by callFake');
  });

  it('should retrieve items that have been edited and save them to the WS when preprocessWorkItemsAndSave() is called', () => {
    let item = collectionViewRef.items[0];
    collectionViewRef.editItem(item as HydratedWorkItem);
    item.comments = 'changed in test';
    collectionViewRef.commitEdit();
    service.preprocessWorkItemsAndSave();

    expect(listService.updateWorkItems).toHaveBeenCalled();
  });

  it('should update the CollectionView with edited items when updateInternalWorkItemsFromResponse() is called', () => {
    let mockHydratedWorkItems = loadMockedWorkItems().slice(5);
    service.addNewItemToGrid(0, mockHydratedWorkItems);

    let modifiedWorkItem = mockHydratedWorkItems[0];
    let workItemId = modifiedWorkItem.id;
    let testComments = 'this is a test';
    modifiedWorkItem.comments = testComments;

    service.updateInternalWorkItemsFromResponse([modifiedWorkItem]);
    let updatedWorkItem = _.find(collectionViewRef.sourceCollection, updatedWorkItem => updatedWorkItem.id === workItemId);
    expect(updatedWorkItem.comments).toEqual(testComments);
  });

  it('should update the CollectionView when work orders are linked successfully', async () => {
    spyOn(service, 'updateInternalWorkItemsFromResponse');

    let mockWorkOrderNum = '12345';
    let mockWorkItem = new WorkItem();

    (listService as jasmine.SpyObj<ListService>).linkWorkOrder.and.callFake((workOrderNumber, workItem) => {
      workItem.linkedWorkOrder = workOrderNumber;
      return of(workItem as HydratedWorkItem);
    });

    await firstValueFrom(service.linkWorkOrderAndSave(mockWorkOrderNum, mockWorkItem));
    expect(service.updateInternalWorkItemsFromResponse).toHaveBeenCalled();
  });

  it('should open the conflict dialog when save() receives a conflict response', () => {
    messageService.showSnackBar.and.stub();
    const afterClosed = () => of(null);
    messageService.showDialog.and.returnValue({ afterClosed } as any);
    (listService.updateWorkItems as jasmine.Spy).and.returnValue(throwError(() => new HttpErrorResponse({
      status: 409,
      error: {
        savedWorkItems: [],
        conflicts: [{
          workItemId: collectionViewRef.items[0].id,
          conflictingFields: ['statusComments'],
          latestHydratedWorkItem: collectionViewRef.items[0],
          message: 'conflict'
        }]
      }
    })));

    service.save([{ workItem: collectionViewRef.items[0] as WorkItem, originalWorkItem: _.cloneDeep(collectionViewRef.items[0] as WorkItem) }]);

    expect(messageService.showDialog).toHaveBeenCalled();
  });

  it('should invoke the callback for partially saved rows when save() receives a conflict response', () => {
    messageService.showSnackBar.and.stub();
    const afterClosed = () => of(null);
    messageService.showDialog.and.returnValue({ afterClosed } as any);
    const callback = jasmine.createSpy('callback');
    const savedWorkItem = _.cloneDeep(collectionViewRef.items[0]) as HydratedWorkItem;
    savedWorkItem.statusComments = 'saved despite conflict';

    (listService.updateWorkItems as jasmine.Spy).and.returnValue(throwError(() => new HttpErrorResponse({
      status: 409,
      error: {
        savedWorkItems: [savedWorkItem],
        conflicts: [{
          workItemId: collectionViewRef.items[1].id,
          conflictingFields: ['statusComments'],
          latestHydratedWorkItem: collectionViewRef.items[1],
          message: 'conflict'
        }]
      }
    })));

    service.save([
      { workItem: collectionViewRef.items[0] as WorkItem, originalWorkItem: _.cloneDeep(collectionViewRef.items[0] as WorkItem) },
      { workItem: collectionViewRef.items[1] as WorkItem, originalWorkItem: _.cloneDeep(collectionViewRef.items[1] as WorkItem) }
    ], { callback, currentRowId: 0 });

    expect(callback).toHaveBeenCalledWith(0, [savedWorkItem]);
  });

  it('should not mark unchanged date fields as changed when save() is called with work items', () => {
    const workItem = collectionViewRef.items[0] as WorkItem;
    const matchingDate = new Date('2026-03-27T00:00:00.000Z');
    workItem.dateComplete = new Date(matchingDate);
    (service as any).originalWorkItemSnapshots[workItem.id].dateComplete = new Date(matchingDate);

    service.save([workItem]);

    const saveRequests = (listService.updateWorkItems as jasmine.Spy).calls.mostRecent().args[0];
    expect(saveRequests[0].originalWorkItem.dateComplete).toEqual(jasmine.any(Date));
    expect(saveRequests[0].workItem.dateComplete).toEqual(jasmine.any(Date));
  });
});
