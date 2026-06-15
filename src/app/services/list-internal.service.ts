import { Injectable } from '@angular/core';
import { CollectionView, SortDescription } from '@grapecity/wijmo';
import * as wjcGridFilter from '@grapecity/wijmo.grid.filter';
import { ColumnBinding } from '../models/component-config/column-binding';
import { Observable, of } from 'rxjs'
import { delay, map, tap } from 'rxjs/operators'
import { ListService } from './list.service';
import Utils from '../models/utils/utils';
import * as _ from 'lodash';
import { VeWo } from '../models/VeWo';
import { HydratedWorkItem } from '../models/HydratedWorkItem';
import { Status } from '../models/Status';
import { FilterMenuOptions } from '../components/line-items/list/filter-menu-options';
import { MessageService } from './message.service';
import { WorkItem, workItemKeys } from '../models/WorkItem';
import { WorkItemSaveRequest } from '../models/WorkItemSaveRequest';
import { WorkItemBatchSaveResponse } from '../models/WorkItemBatchSaveResponse';
import { HttpErrorResponse } from '@angular/common/http';
import { ConflictResolutionDialogComponent } from '../components/line-items/list/conflict-resolution-dialog/conflict-resolution-dialog.component';


@Injectable({
  providedIn: 'root'
})
export class ListInternalService {

  DELAY_TIME: number = 5000;
  lastSaved: string = null;
  private collectionView: CollectionView = null;
  private originalWorkItemSnapshots: {[key: number]: WorkItem} = {};

  constructor(private listService: ListService,
    private messageService: MessageService) { }

  public getPopulatedCollectionView(): Observable<CollectionView> {
    if (!_.isNil(this.collectionView)) {
      return of(this.collectionView);
    } else {
      return this.listService.getHydratedWorkItemsData().pipe(
        delay(this.DELAY_TIME),
        map((workItems) => {
          Utils.convertIsoDateStringstoDateObj(workItems);
          Utils.setStepsToFormattedString(workItems);
          this.storeOriginalSnapshots(workItems);
          this.collectionView = new CollectionView(workItems, {
            trackChanges: true,
            refreshOnEdit: false,
            sortDescriptions: [ColumnBinding.WORK_AUTHORIZATION_SUBMIT_DATE, ColumnBinding.PARENT_LINE_ITEM_ID] // A sort description is needed if we want to be able to sort new added workItems that are the result of splitting a work item.
          });

          return this.collectionView;
        }),
      );
    }
  }

  public clearState() {
    this.collectionView = null;
    this.lastSaved = null;
    this.originalWorkItemSnapshots = {};
  }

  public clearWOFieldsFromRow(row: number): void {
    _.assign(this.collectionView.items[row], new VeWo());
    this.collectionView.items[row].currentStep = null;
    this.collectionView.items[row].nextSteps = null;
  }

  /**
   * Applies a Status column filter to match the quick filter option.
   * @param menuItem quick filter option
   * @param filter flex grid filter
   */
  public toggleFilter(menuItem: string, filter: wjcGridFilter.FlexGridFilter) {
    let colFilter = filter.getColumnFilter(ColumnBinding.STATUS).valueFilter;
    colFilter.showValues = this.getValuesToShow(menuItem);
    filter.apply();

    // Check if completed quick filter is applied and apply the appropriate sort
    this.applySortBasedOnFilter(menuItem);
  }

  /**
   * Clears all active Wijmo column filters without resetting sort, layout, or quick-filter menu state.
   * @param filter flex grid filter
   */
  public clearColumnFilters(filter: wjcGridFilter.FlexGridFilter, activeQuickFilter?: string) {
    if (_.isNil(activeQuickFilter)) {
      filter.clear();
    } else {
      filter.grid.columns.forEach((column) => {
        if (column.binding !== ColumnBinding.STATUS) {
          let colFilter = filter.getColumnFilter(column, false);
          if (!_.isNil(colFilter)) {
            colFilter.clear();
          }
        }
      });
    }

    filter.apply();
  }

  /**
   * Given a quick filter option, gets the object to apply to the Status column filter.
   * @param menuItem
   * @private
   */
  private getValuesToShow(menuItem: string) {
    let values = {};
    if (menuItem.includes(FilterMenuOptions.ALL)) {
      // Set all status option visibilities to true
      for (let option in Status) {
        values[Status[option]] = true;
      }
      // Set empty status visibility to true
      values[''] = true;
    } else if (menuItem.includes(FilterMenuOptions.OPEN)) {
      // Set all status options except completed and stopped visibilities to true
      for (let option in Status) {
        if (Status[option] !== Status.COMPLETED && Status[option] !== Status.STOPPED) {
          values[Status[option]] = true;
        }
      }
      values[''] = true;
    } else if (menuItem.includes(FilterMenuOptions.NEW)) {
      // "New" line items have empty status
      values[''] = true;
    } else {
      // If not one of the above menu options that display multiple statuses, display only the selected status
      values[menuItem] = true;
    }
    return values;
  }

  /**
   * Sorts the data in the grid by Completed if Completed quick filter is applied. Clears sort if not applied.
   * @param menuItem
   * @private
   */
  private applySortBasedOnFilter(menuItem: string) {
    const sortDateComplete = new SortDescription(ColumnBinding.DATE_COMPLETE, false);
    if (menuItem.includes(FilterMenuOptions.COMPLETED)) {
      this.collectionView.sortDescriptions.push(sortDateComplete);
    } else {
      const indexOfSortDateComplete = this.collectionView.sortDescriptions.indexOf(sortDateComplete);
      if (indexOfSortDateComplete > -1) {
        this.collectionView.sortDescriptions.splice(indexOfSortDateComplete, 1);
      }
    }
  }

  public addNewItemToGrid(sourceRowIndex?: number, items?: HydratedWorkItem[]): void {
    if (_.isArray(items)) {
      const itemsToAdd = items.slice(0, -1);

      itemsToAdd.forEach((item) => {
        let newIt = this.collectionView.addNew();

        // initialize the object with its respective values.
        _.mapKeys(item, (value, key) => newIt[key] = value);

        this.collectionView.commitNew();

        sourceRowIndex++;
        this.collectionView.refresh();
      });
    }
  }

  public save(workItemSaveRequestsOrWorkItems: WorkItemSaveRequest[] | WorkItem[], callbackAndArgs?): void {
    const workItemSaveRequests = this.normalizeSaveRequests(workItemSaveRequestsOrWorkItems);
    this.listService.updateWorkItems(workItemSaveRequests).subscribe({
      next: (response: WorkItemBatchSaveResponse) => {
        if (!_.isNil(response)) {
          this.lastSaved = new Date().toLocaleDateString();
          this.handleSavedWorkItems(response.savedWorkItems, callbackAndArgs);
        }
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 409 && error.error) {
          const response = error.error as WorkItemBatchSaveResponse;
          if (!_.isNil(response.savedWorkItems) && response.savedWorkItems.length > 0) {
            this.handleSavedWorkItems(response.savedWorkItems, callbackAndArgs);
          }

          this.messageService.showSnackBar('This row changed on the server before your save completed. Review the latest values and try again.', 'CLOSE', 5000);
          const dialogRef = this.messageService.showDialog(ConflictResolutionDialogComponent, {
            width: '1000px',
            maxWidth: '1000px',
            data: {
              conflicts: response.conflicts || [],
              saveRequests: workItemSaveRequests
            }
          });

          dialogRef.afterClosed().subscribe((resolvedRequests: WorkItemSaveRequest[] | null) => {
            if (!_.isNil(resolvedRequests) && resolvedRequests.length > 0) {
              this.save(resolvedRequests);
            }
          });
        }
      }
    });
  }

  public preprocessWorkItemsAndSave(additionalWorkItems?: HydratedWorkItem[]): void {
    let workItemsToSave: WorkItemSaveRequest[] = [];
    if (!_.isNil(additionalWorkItems)) {
      this.collectionView.itemsEdited.push(...additionalWorkItems);
    }

    this.collectionView.itemsEdited.forEach((obj) => {
      const updatedItem = _.cloneDeep(_.pick(obj, workItemKeys));
      const originalItem = _.cloneDeep(this.originalWorkItemSnapshots[obj.id] || _.pick(obj, workItemKeys));
      Utils.convertStringDateObjToStrings(updatedItem, true);
      Utils.convertStringDateObjToStrings(originalItem, true);
      workItemsToSave.push({
        workItem: updatedItem,
        originalWorkItem: originalItem
      });
    });

    this.save(workItemsToSave);
  }

  public updateInternalWorkItemsFromResponse(response: HydratedWorkItem[]): void {
    if (_.isNil(response) || response.length === 0) {
      return;
    }
    Utils.formatResponse(response);
    this.collectionView.sourceCollection = _.map(this.collectionView.sourceCollection, originalWorkItem => {
      return _.find(response, updatedWorkItem => updatedWorkItem.id === originalWorkItem.id
        && updatedWorkItem.parentLineItem.id === originalWorkItem.parentLineItem.id
        && updatedWorkItem.parentLineItem.version === originalWorkItem.parentLineItem.version) || originalWorkItem;
    });
    this.storeOriginalSnapshots(response);
  }

  public linkWorkOrderAndSave(workOrderNumber: string, workItem: WorkItem): Observable<HydratedWorkItem> {
    return this.listService.linkWorkOrder(workOrderNumber, workItem).pipe(
      tap((response: HydratedWorkItem) => {
        this.updateInternalWorkItemsFromResponse([response]);
      })
    );
  }

  private storeOriginalSnapshots(workItems: WorkItem[]): void {
    workItems.forEach((workItem) => {
      this.originalWorkItemSnapshots[workItem.id] = _.cloneDeep(_.pick(workItem, workItemKeys)) as WorkItem;
    });
  }

  private normalizeSaveRequests(workItemSaveRequestsOrWorkItems: WorkItemSaveRequest[] | WorkItem[]): WorkItemSaveRequest[] {
    return workItemSaveRequestsOrWorkItems.map((item: WorkItemSaveRequest | WorkItem) => {
      if ((item as WorkItemSaveRequest).workItem) {
        return item as WorkItemSaveRequest;
      }

      const workItem = item as WorkItem;
      const normalizedWorkItem = _.cloneDeep(_.pick(workItem, workItemKeys)) as WorkItem;
      const normalizedOriginalWorkItem = _.cloneDeep(this.originalWorkItemSnapshots[workItem.id] || _.pick(workItem, workItemKeys)) as WorkItem;
      Utils.convertStringDateObjToStrings(normalizedWorkItem, true);
      Utils.convertStringDateObjToStrings(normalizedOriginalWorkItem, true);

      return {
        workItem: normalizedWorkItem,
        originalWorkItem: normalizedOriginalWorkItem
      };
    });
  }

  private handleSavedWorkItems(savedWorkItems: HydratedWorkItem[], callbackAndArgs?): void {
    if (_.isNil(savedWorkItems) || savedWorkItems.length === 0) {
      return;
    }

    if (!_.isNil(callbackAndArgs)) {
      callbackAndArgs.callback(callbackAndArgs.currentRowId, savedWorkItems);
    }

    this.updateInternalWorkItemsFromResponse(savedWorkItems);
    this.removeSavedItemsFromEditedCollection(savedWorkItems);
  }

  private removeSavedItemsFromEditedCollection(savedWorkItems: WorkItem[]): void {
    if (_.isNil(this.collectionView) || _.isNil(this.collectionView.itemsEdited)) {
      return;
    }

    const savedIds = savedWorkItems.map(workItem => workItem.id);
    for (let i = this.collectionView.itemsEdited.length - 1; i >= 0; i--) {
      if (savedIds.includes(this.collectionView.itemsEdited[i].id)) {
        this.collectionView.itemsEdited.splice(i, 1);
      }
    }
  }

}
