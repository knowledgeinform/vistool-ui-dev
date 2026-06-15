import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CollectionView  } from '@grapecity/wijmo';  
import * as wjcGrid from '@grapecity/wijmo.grid';
import { HydratedWorkItem } from 'src/app/models/HydratedWorkItem';
import * as _ from 'lodash';
import { ColumnBinding } from 'src/app/models/component-config/column-binding';

@Component({
  selector: 'app-quantity-change-dialog',
  templateUrl: './quantity-change-dialog.component.html',
  styleUrls: ['./quantity-change-dialog.component.css']
})
export class QuantityChangeDialogComponent implements OnInit {
  @ViewChild('grid', {static: true}) grid: wjcGrid.FlexGrid;

  items: CollectionView<HydratedWorkItem[]>;
  waNumber: string;
  mainFlexGrid: wjcGrid.FlexGrid;
  changedItemsSubset = [];

  constructor(public dialogRef: MatDialogRef<QuantityChangeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data) { 

      this.waNumber = this.data.workAuthorizationNumber;
      this.mainFlexGrid = this.data.grid;
      _.forEach(this.data.items, (item) => {
        let assocItemByParentId = {
          "id": item.id,
          "workAuthorizationPartNumber" : item.workAuthorizationPartNumber, 
          "quantity" : item.quantity,
          "currentStep": item.currentStep
        };
        this.changedItemsSubset.push(assocItemByParentId);
      });
    }

    ngOnInit() {
    
      this.items = new CollectionView(this.changedItemsSubset, {
        trackChanges: true,
        refreshOnEdit: false,
      });

      this.dialogRef.afterClosed().subscribe(result => {
        this.mergeValues(result);
      });
    }
    
    public onCancel() {
      this.dialogRef.close(null);
    }

    mergeValues(result):void {
      let mergedValues = [];
      this.data.items.forEach( ( value ) => {
        _.map(result.itemsEdited, ( val ) => {
          if ( value.id === val.id ) {
            mergedValues.push({...value, quantity: val.quantity})
          }
        });
      });

      if (mergedValues.length > 0) {
        this.mapValuesToSource(mergedValues);
      }
    }

    mapValuesToSource(mergedValues) {
      _.map(this.mainFlexGrid.collectionView.sourceCollection, (sourceCollectionItem) => {
          mergedValues.forEach( (val) => {
              const indexOfRow = this.mainFlexGrid.collectionView.items.indexOf(this.mainFlexGrid.collectionView.items.filter(item => item.id === val.id)[0]);
              this.mainFlexGrid.setCellData(indexOfRow, ColumnBinding.QUANTITY, val.quantity, true, true);        
          });
      });
    }
}
