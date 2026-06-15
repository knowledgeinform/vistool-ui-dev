import { Component, ViewChild } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

import { ListService } from 'src/app/services/list.service';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { HydratedLineItem } from 'src/app/models/HydratedLineItem';

@Component({
  selector: 'app-pick-and-place',
  templateUrl: './pick-and-place.component.html',
  styleUrls: ['./pick-and-place.component.css'],
})

// TODO: Rename component, this should be a dumb component, and should be generic. Purpose increase reusability.
export class PickAndPlaceComponent {

  title = 'Pick & Place';
  // TODO: connect this page to the backend and set the spinner to be visible until all API calls return
  isLoading = false;
  allRecords: HydratedLineItem[] = [];
  newRecords: HydratedLineItem[] = [];
  labeledRecords: HydratedLineItem[] = [];
  loadedRecords: HydratedLineItem[] = [];
  completed: HydratedLineItem[] = [];

  constructor(private lineItemService: ListService, private router: Router) { }

  // ngOnInit(): void {
    // this.lineItemService.getDummyHydratedLineItemData().then(dummyLineItemRecords => {
    //   dummyLineItemRecords.forEach((lineItemVal) => {
    //     if (lineItemVal.pickAndPlace !== null && typeof lineItemVal.pickAndPlace === 'object') {
    //       if (lineItemVal.pickAndPlace.pickAndPlaceNotes !== null) {
    //         let labeledRecord = this.processLineItemRecord(lineItemVal, lineItemVal.pickAndPlace.pickAndPlaceNotes, 'label');
    //         if (typeof labeledRecord !== 'undefined') {
    //           this.labeledRecords.push(labeledRecord);
    //         }
    //       }
    //       if (lineItemVal.pickAndPlace.labeled !== null) {
    //         let loadedRecord = this.processLineItemRecord(lineItemVal, lineItemVal.pickAndPlace, 'loaded');
    //         if (typeof loadedRecord !== 'undefined') {
    //           this.loadedRecords.push(loadedRecord);
    //         }
    //       }
    //     }
    //   });
    // });
  // }

  /* Drop event*/
  drop(event: CdkDragDrop<string[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex);
    }
  }

  processLineItemRecord(sourceItem: HydratedLineItem, filterItem: any, includes: string): HydratedLineItem {
    if (filterItem !== null && filterItem.toLowerCase().includes(includes)) {
      return sourceItem;
    }
  }
}
