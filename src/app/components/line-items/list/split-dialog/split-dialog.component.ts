import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ColumnBinding } from 'src/app/models/component-config/column-binding';
import { DialogConfiguration } from 'src/app/models/component-config/DialogConfiguration';
import Utils from 'src/app/models/utils/utils';
import { WorkItem } from 'src/app/models/WorkItem';
import { ListInternalService } from 'src/app/services/list-internal.service';
import * as _ from 'lodash';
@Component({
  templateUrl: './split-dialog.component.html',
  styleUrls: ['./split-dialog.component.css']
})
export class SplitDialogComponent implements OnInit {
  mainFlexGrid;
  splitQuantity: number = 1; // default
  quantityToSplitFormGroup = this.formBuilder.group(
    {
      quantityToSplit: ['', [
        Validators.required,
        Validators.min(1),
        Validators.max( this.maxQuantityPerRow() )
      ]],
      numberOfRowsToSplit: ['', [
        Validators.required,
        Validators.min(1),
        Validators.max( this.maxRowQuantity() )
      ]]
    }
  )

  constructor(public dialogRef: MatDialogRef<SplitDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public dialogConfig: DialogConfiguration, private formBuilder:UntypedFormBuilder,
    private listInternalService: ListInternalService) {
      this.mainFlexGrid = this.dialogConfig.data.grid;
  }

  ngOnInit(): void {
    const selectedRow = this.mainFlexGrid.selectedRows[0].index;
    const currentRowData = this.mainFlexGrid.rows[selectedRow].dataItem;
    let newWorkItems: WorkItem[] = [];
    let newCurrentRowQuantity = 0;

    this.dialogRef.afterClosed().subscribe(result => {
      if (!_.isNull(result)) {
        for (let i = 0; i < result.numberOfRows; i++) {
          let newObject = _.assign(new WorkItem(), currentRowData);
          newObject.quantity = parseInt(result.splitQuantity);
          newObject.id = null;
          newWorkItems.push(newObject as WorkItem);
        }

        if (newWorkItems.length > 0) {
          newCurrentRowQuantity = result.currentRowQuantity - (_.sumBy(newWorkItems, (newWorkItem) => {
            if (_.isNull(newWorkItem.id)) {
              return newWorkItem.quantity;
            }
          }));
        }

        this.mainFlexGrid.cells.setCellData(selectedRow, ColumnBinding.QUANTITY, (newCurrentRowQuantity >= 1) ? newCurrentRowQuantity : 0, false);
        newWorkItems.push(this.mainFlexGrid.rows[selectedRow].dataItem);
        _.forEach(newWorkItems, (newItem) => { Utils.convertStringDateObjToStrings(newItem, true);})

        // Use arrow function so 'this' will work in the callback
        let addFn = (a, b) => {this.listInternalService.addNewItemToGrid(a, b)};
        this.listInternalService.save(newWorkItems, {callback: addFn, currentRowId: selectedRow}); // Save new workItem
      }
    });
  }

  public onCancel() {
    this.dialogRef.close(null);
  }

  public getErrorMessage() {

    const ERROR_STRING = 'Please enter a value';
    const REQUIRED_STRING = 'required';
    const MIN_STRING = 'min';
    const MAX_STRING = 'max';

    if(this.quantityToSplitFormGroup.controls.quantityToSplit.hasError(REQUIRED_STRING)) {
      return `${ERROR_STRING} between 1 and ${this.maxQuantityPerRow()}`;
    }
    if(this.quantityToSplitFormGroup.controls.quantityToSplit.hasError(MIN_STRING)) {
      return `${ERROR_STRING} greater than 0.`;
    }
    if(this.quantityToSplitFormGroup.controls.quantityToSplit.hasError(MAX_STRING)) {
      return `${ERROR_STRING} less than or equal to ${this.maxQuantityPerRow()}`;
    }

    if(this.quantityToSplitFormGroup.controls.numberOfRowsToSplit.hasError(REQUIRED_STRING)
      || this.quantityToSplitFormGroup.controls.numberOfRowsToSplit.hasError(MIN_STRING)
      || this.quantityToSplitFormGroup.controls.numberOfRowsToSplit.hasError(MAX_STRING) ) {
          return `${ERROR_STRING} between 1 and ${this.maxRowQuantity()}`;
    }
  }

  maxRowQuantity(): number {
    if((this.dialogConfig.data.currentRowQuantity - 1) < 1) {
      return Math.ceil((this.dialogConfig.data.currentRowQuantity - 1))
    }
    return (this.dialogConfig.data.currentRowQuantity - 1);
  }

  maxQuantityPerRow(): number {
    if((this.dialogConfig.data.currentRowQuantity / this.dialogConfig.data.numberOfRows - 1) < 1) {
      return Math.ceil(this.dialogConfig.data.currentRowQuantity / this.dialogConfig.data.numberOfRows - 1);
    }
    return this.dialogConfig.data.currentRowQuantity / this.dialogConfig.data.numberOfRows - 1;
  }
}
