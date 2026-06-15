import { Component, Input, ViewChild, ViewEncapsulation } from '@angular/core';
import * as wjcGrid from '@grapecity/wijmo.grid';
import * as _ from 'lodash';
import { UntypedFormControl } from '@angular/forms';
import { MatOption } from '@angular/material/core';
import { hiddenColumns } from '../columns';
import { MAT_SELECT_CONFIG } from '@angular/material/select';

@Component({
  selector: 'app-column-picker',
  templateUrl: './column-picker.component.html',
  styleUrls: ['./column-picker.component.css'],
  providers: [{
    provide: MAT_SELECT_CONFIG,
    useValue: { overlayPanelClass: 'column-picker-overlay-pane' }
  }]
})
export class ColumnPickerComponent {

  constructor() {
    this.columnsFormControl = new UntypedFormControl();
    this.columnsFormControl.disable();
  }

  @Input()
  flex: wjcGrid.FlexGrid;

  @ViewChild('allSelected') private allSelected: MatOption;

  columns: wjcGrid.ColumnCollection;
  columnNames: Array<String>;
  selectedColumns: Array<wjcGrid.Column>;
  selectedColumnNames: Array<String>;
  columnsFormControl: UntypedFormControl;

  public initializeColumnPicker(): void {
    // Initialize all variables once grid loads and column information is available
    if (this.flex) {

      // Remove only columns that the application is hiding, not columns the user is hiding
      // Copy filtered columns to a new object
      const hiddenColumnHeaders = hiddenColumns.map(hiddenColumn => hiddenColumn.header);
      this.columns = <wjcGrid.ColumnCollection> _.filter(this.flex.columns, (column) => {if (!hiddenColumnHeaders.includes(column.header)) return column;} );

      // Copy and alphabetize column names only in the column picker, not in the grid
      this.columnNames = _.map(this.columns, col => col.header).sort((col1, col2) => col1.localeCompare(col2, 'en', { sensitivity: 'base' }));

      // Identify column names which should be selected based on isVisible and pass them to the FormControl
      this.selectedColumns = this.columns.filter( (column) => { if (column.isVisible) return column; });
      this.selectedColumnNames = _.map(this.selectedColumns, col => col.header);
      this.columnsFormControl = new UntypedFormControl(this.selectedColumnNames);

      // Fix for a BIZARRE bug that prevents the column picker from enabling
      // Calling .enabled() on the formControl outside the setTimeout block below
      // will not actually enable the component. I believe this is related to:
      // https://github.com/angular/angular/issues/22556
      setTimeout(() => {
        this.columnsFormControl.enable();
      }, 0);
    }
  }

  public updateColumns() {
    this.columns.forEach( (column) => {
      if (this.columnsFormControl.value.includes(column.header)) {
        this.flex.getColumn(column.binding).visible = true;
      } else {
        this.flex.getColumn(column.binding).visible = false;
      }
    })
  }

  public toggleAllSelection() {
    // For each column, update visibility in grid and select/deselect checkbox
    if (this.allSelected.selected) {
      this.columns.forEach( (column) => {
        this.flex.getColumn(column.binding).visible = true;
        this.columnsFormControl.patchValue([0, ...this.columnNames]);
      })
    } else {
      this.columns.forEach( (column) => {
        this.flex.getColumn(column.binding).visible = false;
        this.columnsFormControl.patchValue([]);
      })
    }
  }
}
