import { Injectable } from '@angular/core';
import { ApplicationConstants } from '../models/application-constants';
import { LocalStorageService } from './local-storage.service';
import * as _ from 'lodash';
import { MessageService } from './message.service';
import { GenericDialogComponent } from '../components/shared/generic-dialog/generic-dialog.component';
import { columns } from '../components/line-items/list/columns';
import { BehaviorSubject, concatMap, filter, map, Observable, zip } from 'rxjs';
import { ColumnLayout } from '../models/ColumnLayout';
import { UserService } from './user.service';
import { ColumnLayoutService } from './column-layout.service';

@Injectable({
  providedIn: 'root'
})
export class ColumnLayoutInternalService {

  DEFAULT_PINNED_COLUMNS = 2;
  private columnLayoutBs: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  public columnLayout = this.columnLayoutBs.asObservable();


  constructor(private localStorageService: LocalStorageService,
              private messageService: MessageService,
              private userService: UserService,
              private columnLayoutService: ColumnLayoutService) { }

  public getPinnedColumns(): number {
    let localStoragePinned = this.localStorageService.getData(ApplicationConstants.PIN_LAYOUT);

    if (_.isNil(localStoragePinned)) {
      this.localStorageService.setData(ApplicationConstants.PIN_LAYOUT, this.DEFAULT_PINNED_COLUMNS);
      return this.DEFAULT_PINNED_COLUMNS;
    }

    return parseInt(localStoragePinned);
  }

  public setPinnedColumns(pinned: number): void {
    this.localStorageService.setData(ApplicationConstants.PIN_LAYOUT, pinned);
  }

  public getColumnLayoutFromLocalStorage(): any {
    let localStorageColumnLayout = this.localStorageService.getData(ApplicationConstants.COLUMN_LAYOUT)

    if (!_.isNil(localStorageColumnLayout)) {
      return this.updateCachedColumns(localStorageColumnLayout);
    }

    return null;
  }

  public getColumnLayouts(): Observable<ColumnLayout[]> {
    return this.userService.getCurrentUser().pipe(
      filter(user => !_.isNil(user)),
      concatMap((user) => {
        let usernameSub = this.columnLayoutService.getColumnLayoutsByUsername(user.username);
        let visibilitySub = this.columnLayoutService.getColumnLayoutsByVisibility(true);

        // Zip the results of the previous two calls together and combine them,
        // Then filter out duplicate entries by checking their IDs
        return zip(usernameSub, visibilitySub).pipe(
          map(([layoutsByUsername, layoutsByVisibility]: [ColumnLayout[], ColumnLayout[]]) => {
            return _.uniqBy(layoutsByUsername.concat(...layoutsByVisibility), 'id');
          })
        );
      })
    );
  }

  public setColumnLayout(columnLayout): void {
    this.localStorageService.setData(ApplicationConstants.COLUMN_LAYOUT, JSON.parse(columnLayout));
  }

  // Saves both the column layout and the number of pinned columns
  public saveColumnState(columnLayout, frozenColumns): void {
    let prevColumnLayout = this.getColumnLayoutFromLocalStorage();

    this.setColumnLayout(columnLayout);
    this.setPinnedColumns(frozenColumns);

    if (!_.isNil(prevColumnLayout) && !_.isEmpty(prevColumnLayout)) {
      this.messageService.showSnackBar('Your column layout has been successfully updated', 'CLOSE', 1000);
    } else {
      const dialogConfig = {
        icon: 'check_circle',
        title: 'Column layout has been saved.',
        content: `<p>NOTE: Your column configuration is only saved locally on your browser.</p>
                    <p><strong>IF YOU DELETE YOUR BROWSER CACHE, THE COLUMN LAYOUT CONFIGURATION WILL BE LOST.</strong></p>`,
        alertType: 'success'
      };
      this.messageService.showDialog(GenericDialogComponent, {
        width: ApplicationConstants.STANDARD_DIALOG_WIDTH,
        data: dialogConfig
      });
    }
  }
  // Changed access to public as for some time we will have to rely on both the localStorage
  // and some coming from the DB.
  public updateCachedColumns(columnLayout: any) {
    let isChanged = false;

    // convert to JSON to make it lodash friendly
    if(_.isString(columnLayout)) {
      columnLayout = JSON.parse(columnLayout);
    }

    // find which columns no longer exist in user cached column layout
    const toBeRemoved = _.differenceBy(columnLayout.columns, columns, "header");
    if (toBeRemoved.length > 0) { // skip if no difference
      // remove columns that no longer exist
      columnLayout.columns = _.differenceBy(columnLayout.columns, toBeRemoved, "header");
    }

    // find which columns were added in columns and add them to user cached column layout
    const toBeAdded = _.differenceBy(columns, columnLayout.columns, "header");
    if (toBeAdded.length > 0) { // skip if no difference
      // set new columns to invisible by default
      _.forEach(toBeAdded, (tba) => tba.visible = false);

      // append new columns
      columnLayout.columns = _.concat(columnLayout.columns, toBeAdded);
    }

    isChanged = (toBeAdded.length > 0 || toBeRemoved.length > 0);

    // update user's column layout columns with columns properties
    // using for() as _.forEach or .forEach would not update values
    let updatedChange = false; // to only visit comparison block once
    for (let i = 0; i < columnLayout.columns.length; i++) {
      const beforeUpdate = {...columnLayout.columns[i]};
      const isVisible = columnLayout.columns[i].visible; // store user visibility
      const width = columnLayout.columns[i].width; // store user width

      // Remove the dataMap field if it exists, as it is a Wijmo object and thus not serializable
      columnLayout.columns[i] = _.omit(_.find(columns, {'header': columnLayout.columns[i].header}), ['dataMap']);

      if (isVisible != undefined && isVisible != null) {
        columnLayout.columns[i].visible = isVisible;
      }

      if (width != undefined && width != null) {
        columnLayout.columns[i].width = width;
      }

      if (!isChanged && !updatedChange) {
        // TODO: might want to check whether keys match as well
        Object.keys(beforeUpdate).forEach(k => { // check every key, value for changes
          // to avoid too much complexity with object deep copy, checking shallow copy only
          if (beforeUpdate[k] != columnLayout.columns[i][k] && !Array.isArray(beforeUpdate[k])) {
              isChanged = true;
              updatedChange = true;
          }
        });
      }
    }

    // save changes, if any, back to browser cache
    this.localStorageService.setData(ApplicationConstants.COLUMN_LAYOUT, columnLayout);

    if(isChanged) {
      this.messageService.showSnackBar('Columns have been updated. Please review your saved layout for changes.', 'CLOSE', 5000);
    }

    return JSON.stringify(columnLayout);
  }
}
