import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ListService } from './list.service';
import { VistoolWsService } from './vistool-ws.service';
import { WorkItemBatchSaveResponse } from '../models/WorkItemBatchSaveResponse';

describe('ListService', () => {
  let service: ListService;
  let vistoolWsServiceSpy: jasmine.SpyObj<VistoolWsService>;

  beforeEach(() => {
    const vistoolWsSpy = jasmine.createSpyObj('VistoolWsService', ['httpGet', 'httpPut']);

    TestBed.configureTestingModule({
      providers: [
        ListService,
        { provide: VistoolWsService, useValue: vistoolWsSpy }
      ]
    });

    service = TestBed.inject(ListService);
    vistoolWsServiceSpy = TestBed.inject(VistoolWsService) as jasmine.SpyObj<VistoolWsService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return HydratedLineItems when getHydratedLineItemData() is called', (done: DoneFn) => {
    const mockHydratedLineItems = require('../../assets/data/HydratedLineItems.json');
    vistoolWsServiceSpy.httpGet.and.returnValue(of(mockHydratedLineItems));

    service.getHydratedLineItemData().subscribe((lineItems) => {
      expect(vistoolWsServiceSpy.httpGet).toHaveBeenCalledWith('LineItems');
      expect(lineItems).toEqual(mockHydratedLineItems);
      done();
    });
  });

  it('should update provided line items when updateLineItems() is called', (done: DoneFn) => {
    const mockLineItem = require('../../assets/data/LineItem.json');
    vistoolWsServiceSpy.httpPut.and.callFake((_path, body) => of(body));

    service.updateLineItems([mockLineItem]).subscribe((lineItems: any) => {
      expect(vistoolWsServiceSpy.httpPut).toHaveBeenCalledWith('LineItems', [mockLineItem]);
      expect(lineItems[0].id).toBe(mockLineItem.id);
      done();
    });
  });

  it('should return HydratedWorkItems when getHydratedWorkItemsData() is called', (done: DoneFn) => {
    const mockHydratedWorkItems = require('../../assets/data/WorkItems.json').slice(5);
    vistoolWsServiceSpy.httpGet.and.returnValue(of(mockHydratedWorkItems));

    service.getHydratedWorkItemsData().subscribe((workItems) => {
      expect(vistoolWsServiceSpy.httpGet).toHaveBeenCalledWith('WorkItems');
      expect(workItems).toEqual(mockHydratedWorkItems);
      done();
    });
  });

  it('should update provided work item save requests when updateWorkItems() is called', (done: DoneFn) => {
    const mockWorkItem = require('../../assets/data/WorkItem.json');
    const saveRequests = [{ workItem: mockWorkItem, originalWorkItem: mockWorkItem }];
    const mockBatchResponse: WorkItemBatchSaveResponse = {
      savedWorkItems: [mockWorkItem as any],
      conflicts: []
    };
    vistoolWsServiceSpy.httpPut.and.returnValue(of(mockBatchResponse));

    service.updateWorkItems(saveRequests as any).subscribe((response) => {
      expect(vistoolWsServiceSpy.httpPut).toHaveBeenCalledWith('WorkItems', saveRequests);
      expect(response).toEqual(mockBatchResponse);
      done();
    });
  });

  it('should return conflict details from updateWorkItems() response', (done: DoneFn) => {
    const mockWorkItem = require('../../assets/data/WorkItem.json');
    const saveRequests = [{ workItem: mockWorkItem, originalWorkItem: mockWorkItem }];
    const conflictResponse: WorkItemBatchSaveResponse = {
      savedWorkItems: [],
      conflicts: [{
        workItemId: mockWorkItem.id,
        conflictingFields: ['statusComments'],
        latestHydratedWorkItem: mockWorkItem as any,
        message: 'conflict'
      }]
    };
    vistoolWsServiceSpy.httpPut.and.returnValue(of(conflictResponse));

    service.updateWorkItems(saveRequests as any).subscribe((response) => {
      expect(vistoolWsServiceSpy.httpPut).toHaveBeenCalledWith('WorkItems', saveRequests);
      expect(response.conflicts.length).toBe(1);
      expect(response.conflicts[0].workItemId).toBe(mockWorkItem.id);
      done();
    });
  });

  it('should return a HydratedWorkItem with provided id when getHydratedWorkItemById() is called', (done: DoneFn) => {
    const id = 1;
    const mockHydratedWorkItem = require('../../assets/data/WorkItem.json');
    vistoolWsServiceSpy.httpGet.and.returnValue(of(mockHydratedWorkItem));

    service.getHydratedWorkItemById(id).subscribe((workItem) => {
      expect(vistoolWsServiceSpy.httpGet).toHaveBeenCalledWith(`WorkItem/${id}`);
      expect(workItem.id).toBe(id);
      done();
    });
  });

  it('should return work order numbers when getWorkOrderNumbers() is called', (done: DoneFn) => {
    const mockWorkOrderNumbers = require('../../assets/data/workOrderNumbers.json').workOrderNumbers;
    vistoolWsServiceSpy.httpGet.and.returnValue(of(mockWorkOrderNumbers));

    service.getWorkOrderNumbers().subscribe((workOrderNumbers) => {
      expect(vistoolWsServiceSpy.httpGet).toHaveBeenCalledWith('WorkOrderNumbers');
      expect(workOrderNumbers).toEqual(mockWorkOrderNumbers);
      done();
    });
  });

  it('should update linkedWorkOrder when linkWorkOrder() is called', (done: DoneFn) => {
    const workOrderNumber = '12345';
    const mockWorkItem = require('../../assets/data/WorkItem.json');
    vistoolWsServiceSpy.httpPut.and.callFake((_path, body) => {
      const workItem = { ...body, linkedWorkOrder: workOrderNumber };
      return of(workItem);
    });

    service.linkWorkOrder(workOrderNumber, mockWorkItem).subscribe((workItem) => {
      expect(vistoolWsServiceSpy.httpPut).toHaveBeenCalledWith(`LinkWorkOrder?workOrderNumber=${workOrderNumber}`, mockWorkItem);
      expect(workItem.linkedWorkOrder).toBe(workOrderNumber);
      done();
    });
  });
});
