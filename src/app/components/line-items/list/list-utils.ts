import { Status } from '../../../models/Status';
import * as wjcCore from '@grapecity/wijmo';
import * as wjcGrid from '@grapecity/wijmo.grid';
import * as _ from 'lodash';
import { ColumnConfiguration } from 'src/app/models/component-config/column-configuration';
import { DataType } from '@grapecity/wijmo';
import { ColumnBinding } from '../../../models/component-config/column-binding';
import { VistoolUserRoleNames } from 'src/app/models/vistooluser/VisToolUserRole';
import { HydratedWorkItem } from 'src/app/models/HydratedWorkItem';
import { MessageService } from 'src/app/services/message.service';

export class ListUtils {

  static formatExpediteCallback(sheet: any, event: wjcGrid.FormatItemEventArgs): void {
    const expedite = sheet.getCellData(event.row, ColumnBinding.EXPEDITE);
    const row = sheet.rows[event.row];
    if (!_.isNil(row)) {
      row.cssClass = (!_.isNil(expedite) && expedite) ? 'is-expedite' : '';
    }
  }

  static formatStatusCallback(sheet: any, event: wjcGrid.FormatItemEventArgs): void {
    const statusData = sheet.getCellData(event.row, event.col, true);
    /**
     * FIXME: This code needs to be refactored once we establish what the values of the Status column are.
     * Also need to figure out how to use icons (svg) inside the cells.
     */

    if (statusData !== undefined) {
      let classStyle = '';
      if (wjcCore.hasClass(event.cell, 'wj-alt')) { wjcCore.removeClass(event.cell, 'wj-alt'); }

      switch (statusData) {
        case Status.TEST:
          classStyle = 'cell-test';
          break;
        case Status.INPROCESS:
          classStyle = 'cell-in-process';
          break;
        case Status.ONHOLD:
        case Status.STOPPED:
          classStyle = 'cell-on-hold';
          break;
        case Status.CHANGED:
          classStyle = 'cell-kit-changed';
          break;
        case Status.COMPLETED:
          classStyle = 'cell-completed';
          break;
        case Status.KITAUDIT:
          classStyle = 'cell-kit-audit';
          break;
      }
      wjcCore.addClass(event.cell, classStyle);
    }
  }

  static updateDateCompleteCallback(sheet: any, event: wjcGrid.CellRangeEventArgs) {
    const statusData = sheet.getCellData(event.row, event.col, true);
    const currentDateComplete = sheet.getCellData(event.row, ColumnBinding.DATE_COMPLETE, false);

    // First check if the object has been newly completed. If so, store the date.
    if (statusData === Status.COMPLETED && currentDateComplete === null) {
      sheet.setCellData(event.row, ColumnBinding.DATE_COMPLETE, new Date());
    }
    // If the date exists but the status is not completed, the status must have reverted. Remove the date.
    if (statusData !== Status.COMPLETED && currentDateComplete !== null) {
      sheet.setCellData(event.row, ColumnBinding.DATE_COMPLETE, null);
    }
  }

  // This function can be used to add a callback to any event that uses CellRangeEventArgs
  static triggerFunctionIfColumnChange(sheet: wjcGrid.FlexGrid, event: wjcGrid.CellRangeEventArgs, changedColumns, callback, ...args): void {
    if (event.panel === sheet.cells) {
      const col = sheet.columns[event.col];
      if (event.row >= 0 && changedColumns.includes(col.binding)) {
        if (callback !== undefined) { callback(sheet, event, ...args); }
      }
    }
  }


  static setIsRequiredToFalse(columns: ColumnConfiguration[] | wjcGrid.ColumnCollection) {
    columns.forEach((column) => {
      if (column.dataType !== DataType.String) {
        column.isRequired = false;
      }
    });
  }

  static setColumnsToUse(columns: ColumnConfiguration[], currentUserRole: VistoolUserRoleNames) {
    // to prevent the constant from being modified the columnConfiguration array of objects needs to be cloned
    let colsCopy = _.cloneDeep(columns);
    return _.forEach(colsCopy, col => {
      if (col.isReadOnly !== true) {
        if (col.isReadOnly === 'EDITOR_OR_ADMIN') {
          // This assignment checks if the roles are ADMIN or EDITOR and sets the isReadOnly flag to false.
          col.isReadOnly = currentUserRole === VistoolUserRoleNames.ADMIN || currentUserRole === VistoolUserRoleNames.EDITOR ? false : true;
        } else if (col.isReadOnly === 'VIEWER') {
          col.isReadOnly = true;
          col.cssClass = 'read-only';
        }
      }
    });
  }

  /**
   * This method is a wrapper for the 'setColumnsToUse' method that returns the result of that method as a string.
   * @param columns - the columns to be used
   * @param currentUserRole - the current user role
   */
  static getColumnsToUseAsColumnLayoutString(columns: ColumnConfiguration[], currentUserRole: VistoolUserRoleNames) {
    return JSON.stringify(
      { 'columns': ListUtils.setColumnsToUse(columns, currentUserRole) }
    );
  }

  // This method iterates over the cloned columns constant then maps the value of the column config that
  // comes from the server and sets the isReadOnly and cssClass to be the same as the columns constant value for those properties.
  static changeIsReadOnlyToColConfigValue(originalColumnConfig: ColumnConfiguration[], columnLayoutConfig: ColumnConfiguration[]) {
    let colsCopy = _.cloneDeep(originalColumnConfig);

    _.forEach(colsCopy, col => {
      _.forEach(columnLayoutConfig, layoutConfig => {
        if (col.binding === layoutConfig.binding) {
          layoutConfig.isReadOnly = col.isReadOnly;
          layoutConfig.cssClass = col.cssClass;
          return;
        }
      });
    });
    return columnLayoutConfig;

  }

  static formatSteps(sheet: any, event: wjcGrid.FormatItemEventArgs): void {
    const stepData = sheet.getCellData(event.row, event.col);
    const STEPS_TO_SHOW = 2;

    if (!_.isNil(stepData)) {
      if (typeof stepData === 'string') {
        let stepArr = stepData.split(/[,]/);
        stepArr = _.filter(stepArr, (step) => !step.trim().startsWith('C '));
        const formattedString = stepArr.slice(0, STEPS_TO_SHOW).join(", ");
        const remainingSteps = stepArr.length > STEPS_TO_SHOW ? `, + ${stepArr.length - STEPS_TO_SHOW}` : '';
        event.cell.innerHTML = formattedString.concat(remainingSteps);
      }
    } else {
      event.cell.innerHTML = 'N/A';
    }
  }

  static warnIfStatusChangedButQuantitiesNotEqual(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs, messageService: MessageService) {
    const status = s.cells.getCellData(e.row, ColumnBinding.STATUS, true);
    const quantity = s.cells.getCellData(e.row, ColumnBinding.QUANTITY, false);
    const quantityComplete = s.cells.getCellData(e.row, ColumnBinding.QUANTITY_COMPLETE, false);

    if (status === Status.COMPLETED && quantity !== quantityComplete) {
      messageService.showSnackBar('Status has been set to complete but the quantity complete does not match the quantity.', 'CLOSE', 5000);
    }
  }

  static getAssociatedItemsByParentID(collectionView: any, currentItem: HydratedWorkItem) {
    return _.filter(collectionView.sourceCollection, (item) => {
      return item.parentLineItem.id === currentItem.parentLineItem.id
    });
  }

  // Will return the delta quantity of all work Items
  static getQtyDelta(workItem: HydratedWorkItem[]): number {
    // TODO: add condition that filters the items that are closed, completed, or stopped
    let quantityOfAggregate = (workItem.length === 1) ? workItem[0].quantity : _.sumBy(workItem, (obj) => obj.quantity);
    return workItem[0].parentLineItem.quantity - quantityOfAggregate;
  }

  /**
   * Sets the given cell to be vertically oriented, and sets the corresponding column width.
   * @param panel
   * @param cell
   * @param cell
   * @param width
   */
  static formatVerticalHeaderCells(cell, width: number): any {
    console.log(typeof cell);
    console.log(cell);
    // cell.cssClass += `<!--<span class="vertical">${cell.header}</span>-->`;
    cell.cssClass += " vertical";
    // cell.textAlign = 'left';
    cell.size = width;
    return cell;
  }
}
