import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import * as gridPdf from '@grapecity/wijmo.grid.pdf';
import * as pdf from '@grapecity/wijmo.pdf';
import * as grid from '@grapecity/wijmo.grid';
import {formatDate} from "@angular/common";

@Component({
  selector: 'app-export-dialog',
  templateUrl: './export-dialog.component.html',
  styleUrls: ['./export-dialog.component.css']
})
export class ExportDialogComponent {
  selectedWidth: string;
  flexGrid: grid.FlexGrid;

  constructor(public dialogRef: MatDialogRef<ExportDialogComponent>,
              @Inject(MAT_DIALOG_DATA) data) {
    this.flexGrid = data.grid;
  }

  public onCancel() {
    this.dialogRef.close(null);
  }

  private exportGrid(flexGrid: grid.FlexGrid, scaleMode: gridPdf.ScaleMode.ActualSize) : void {
    let date = formatDate(new Date(), 'yyyy-MM-dd-hhmmss', 'en');
    let orientation = pdf.PdfPageOrientation.Landscape,
      exportMode = gridPdf.ExportMode.All,
      pdfName = 'line-items-export-' + date + '.pdf';

    gridPdf.FlexGridPdfConverter.export(flexGrid, pdfName, {
      scaleMode: scaleMode,
      exportMode: exportMode,
      documentOptions: {
        compress: true,
        footer: { declarative: { text: '\t&[Page] of &[Pages]' } },
        pageSettings: {
          layout: orientation
        }
      }
    });
  }

  public onExportDialog() {
    let scaleMode;
    if (this.selectedWidth == 'actual') {
      scaleMode = gridPdf.ScaleMode.ActualSize;
    } else {
      scaleMode = gridPdf.ScaleMode.PageWidth;
    }
    this.exportGrid(this.flexGrid, scaleMode);
    this.dialogRef.close();
  }

}
