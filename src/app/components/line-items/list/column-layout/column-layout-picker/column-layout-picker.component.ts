import { Component, Input, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ColumnLayout } from 'src/app/models/ColumnLayout';
import { ColumnLayoutService } from 'src/app/services/column-layout.service';
import * as wjcGrid from '@grapecity/wijmo.grid';
import * as wjcGridFilter from '@grapecity/wijmo.grid.filter';
import { ColumnLayoutInternalService } from 'src/app/services/column-layout-internal.service';
import { UserService } from 'src/app/services/user.service';
import * as _ from 'lodash';
import { ColumnBinding } from 'src/app/models/component-config/column-binding';
import { kitValueArray } from 'src/app/models/kit.enum';
import { loadingPrioritiesMap } from 'src/app/models/loading-priorities';
import { statusDataMap } from 'src/app/models/Status';
import { workOrderExistsStatusMap } from 'src/app/models/WorkOrderExists';
import { filter } from 'rxjs';
import { VistoolUserRoleNames } from 'src/app/models/vistooluser/VisToolUserRole';
import { ListUtils } from '../../list-utils';
import { colsToResize, columns } from '../../columns';
import { MatSelect } from '@angular/material/select';
import { DataType } from '@grapecity/wijmo';

@Component({
  selector: 'app-column-layout-picker',
  templateUrl: './column-layout-picker.component.html',
  styleUrls: ['./column-layout-picker.component.css']
})
export class ColumnLayoutPickerComponent {
  @Input() flex: wjcGrid.FlexGrid;
  @Input() filter: wjcGridFilter.FlexGridFilter;
  @ViewChild(MatSelect) public matSelect: MatSelect; // has to be exposed for testing purposes.
  columnLayouts: ColumnLayout[] = [];
  columnLayoutFormControl: FormControl<ColumnLayout>;
  currentUser = null;
  currentUserRole = VistoolUserRoleNames.VIEWER;
  editableFields: string[] = [];
  columnsToUse = null;

  constructor(public columnLayoutService: ColumnLayoutService,
    public columnLayoutInternalService: ColumnLayoutInternalService,
    public userService: UserService
  ) {
    this.columnLayoutFormControl = new FormControl();
    this.columnLayoutFormControl.disable();

    this.userService.getCurrentUser().pipe(
      filter(user => !_.isNil(user) && !_.isNil(user.vistoolUserRole))
    ).subscribe(currentUser => {
      this.currentUser = currentUser;
      this.currentUserRole = this.currentUser.vistoolUserRole;
    });

    this.userService.getEditableFields().subscribe(editableFields => {
      this.editableFields = editableFields;
    });
  }

  initializeColumnLayoutPicker() {
    this.columnLayoutInternalService.getColumnLayouts().subscribe((columnLayouts) => {
      if (!_.isEmpty(columnLayouts)) {
        columnLayouts.forEach(layout => {
            let listOfColumns = ListUtils.changeIsReadOnlyToColConfigValue(columns, layout.columnConfigurations);
            // this.columnsToUse = ListUtils.getColumnsToUseAsColumnLayoutString(listOfColumns, this.currentUserRole);
            layout.columnConfigurations = ListUtils.setColumnsToUse(listOfColumns, this.editableFields);
            layout.columnLayoutJson = ListUtils.getColumnsToUseAsColumnLayoutString(layout.columnConfigurations, this.editableFields);
            this.columnLayouts.push(layout);
          });
        this.columnLayoutFormControl.enable();
      }
    });
  }

  updateColumnLayout() {
      // Get current filter definition
      let filterDefinition = this.filter.filterDefinition;

      this.flex.columnLayout = this.columnLayoutFormControl.value.columnLayoutJson as string;

      this.flex.getColumn(ColumnBinding.STATUS).dataMap = statusDataMap;
      this.flex.getColumn(ColumnBinding.EEE_KIT).dataMap = kitValueArray;
      this.flex.getColumn(ColumnBinding.MECH_KIT).dataMap = kitValueArray;
      this.flex.getColumn(ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES).dataMap = loadingPrioritiesMap;
      this.flex.getColumn(ColumnBinding.WORK_ORDER_EXISTS).dataMap = workOrderExistsStatusMap;

      this.flex.columnHeaders.columns.forEach((col, index) => this.formatCellWidths(this.flex.columnHeaders, 0, index, this.flex.columnHeaders.getCellElement(0, index)));

      // Restore the filter definition
      this.filter.filterDefinition = filterDefinition;
  }

  public formatCellWidths(panel: wjcGrid.GridPanel, row: number, col: number, cell: HTMLElement) {
    if (panel.cellType === wjcGrid.CellType.ColumnHeader) {
      switch (panel.columns[col].dataType) {
        case DataType.Boolean:
        case DataType.Number:
          panel.columns[col].size = 25;
          break;
        default:
          _.forEach(colsToResize, (columnBinding) => {
            if (panel.columns[col].binding === columnBinding?.binding) {
              panel.columns[col].size = columnBinding?.width;
            }
          });
      }
    }
  }

  updateGridColumnLayout() {
    // update the grid to use
    this.columnLayoutInternalService.updateCachedColumns(this.columnLayoutFormControl.value);
  }

}