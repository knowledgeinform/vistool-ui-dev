import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { LineItem } from 'src/app/models/LineItem';
import { VistoolWsService } from './vistool-ws.service';
import { HydratedLineItem } from '../models/HydratedLineItem';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HydratedWorkItem } from '../models/HydratedWorkItem';
import { WorkItem } from '../models/WorkItem';
import { VeWo } from '../models/VeWo';
import { VeWoDTO } from '../models/VeWoDTO';
import { WorkItemSaveRequest } from '../models/WorkItemSaveRequest';
import { WorkItemBatchSaveResponse } from '../models/WorkItemBatchSaveResponse';

@Injectable({
  providedIn: 'root'
})
export class ListService {

  LINE_ITEMS_ENDPOINT = 'LineItems';
  WORK_ITEMS_ENPOINT = 'WorkItems';
  WORK_ITEM_ENDPOINT = 'WorkItem';
  WORK_ORDER_NUMBERS_ENDPOINT = 'WorkOrderNumbers';
  WORK_ORDER_ENDPOINT = 'WorkOrder';
  LINK_WORK_ORDER_ENDPOINT = 'LinkWorkOrder';

  constructor(private vistoolWS: VistoolWsService) { }

  getHydratedLineItemData(): Observable<HydratedLineItem[]> {
    return this.vistoolWS.httpGet<HydratedLineItem[]>(this.LINE_ITEMS_ENDPOINT);
  }

  updateLineItems(lineItems: LineItem[]): Observable<HttpResponse<any>> {
    return this.vistoolWS.httpPut(this.LINE_ITEMS_ENDPOINT, lineItems);
  }

  getHydratedWorkItemsData(): Observable<HydratedWorkItem[]> {
    return this.vistoolWS.httpGet<HydratedWorkItem[]>(this.WORK_ITEMS_ENPOINT);
  }

  updateWorkItems(workItemSaveRequests: WorkItemSaveRequest[]): Observable<WorkItemBatchSaveResponse> {
    return this.vistoolWS.httpPut(this.WORK_ITEMS_ENPOINT, workItemSaveRequests);
  }

  getHydratedWorkItemById(id: number): Observable<HydratedWorkItem>{
    return this.vistoolWS.httpGet<HydratedLineItem>(this.WORK_ITEM_ENDPOINT + `/${id}`);
  }

  getWorkOrderNumbers(): Observable<string[]> {
    return this.vistoolWS.httpGet<string[]>(this.WORK_ORDER_NUMBERS_ENDPOINT);
  }

  linkWorkOrder(workOrderNumber: string, workItem: WorkItem): Observable<HydratedWorkItem> {
    return this.vistoolWS.httpPut(`${this.LINK_WORK_ORDER_ENDPOINT}?workOrderNumber=${workOrderNumber}`, workItem);
  }
}


