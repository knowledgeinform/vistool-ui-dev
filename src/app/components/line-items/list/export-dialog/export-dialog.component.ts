import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { formatDate } from '@angular/common';

import * as grid from '@grapecity/wijmo.grid';
import * as gridPdf from '@grapecity/wijmo.grid.pdf';
import * as gridXlsx from '@grapecity/wijmo.grid.xlsx';
import * as pdf from '@grapecity/wijmo.pdf';

export type ExportFormat = 'pdf' | 'excel';

@Component({
  selector: 'app-export-dialog',
  templateUrl: './export-dialog.component.html',
  styleUrls: ['./export-dialog.component.css']
})
export class ExportDialogComponent {
  selectedFormat: ExportFormat;
  selectedWidth: string;
  flexGrid: grid.FlexGrid;

  constructor(
    public dialogRef: MatDialogRef<ExportDialogComponent>,
    @Inject(MAT_DIALOG_DATA) data
  ) {
    this.flexGrid = data.grid;
  }

  public onCancel(): void {
    this.dialogRef.close(null);
  }

  public onExportDialog(): void {
    if (this.selectedFormat === 'excel') {
      this.exportGridToExcel(this.flexGrid);
    } else {
      const scaleMode =
        this.selectedWidth === 'actual'
          ? gridPdf.ScaleMode.ActualSize
          : gridPdf.ScaleMode.PageWidth;

      this.exportGridToPdf(this.flexGrid, scaleMode);
    }

    this.dialogRef.close();
  }

  public isExportDisabled(): boolean {
    if (!this.selectedFormat) {
      return true;
    }

    return this.selectedFormat === 'pdf' && !this.selectedWidth;
  }

  private exportGridToPdf(
    flexGrid: grid.FlexGrid,
    scaleMode: gridPdf.ScaleMode
  ): void {
    const pdfName = `line-items-export-${this.getExportTimestamp()}.pdf`;

    gridPdf.FlexGridPdfConverter.export(flexGrid, pdfName, {
      scaleMode,
      exportMode: gridPdf.ExportMode.All,
      documentOptions: {
        compress: true,
        footer: {
          declarative: {
            text: '\t&[Page] of &[Pages]'
          }
        },
        pageSettings: {
          layout: pdf.PdfPageOrientation.Landscape
        }
      }
    });
  }


  private exportGridToExcel(flexGrid: grid.FlexGrid): void {
    const excelName = `line-items-export-${this.getExportTimestamp()}.xlsx`;

    gridXlsx.FlexGridXlsxConverter.saveAsync(
      flexGrid,
      {
        includeColumnHeaders: true,
        includeCellStyles: true
      },
      excelName
    );
  }

  private getExportTimestamp(): string {
    return formatDate(new Date(), 'yyyy-MM-dd-HHmmss', 'en');
  }

}