import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import * as grid from '@grapecity/wijmo.grid';
import * as gridPdf from '@grapecity/wijmo.grid.pdf';
import * as gridXlsx from '@grapecity/wijmo.grid.xlsx';

import { ExportDialogComponent } from './export-dialog.component';

describe('ExportDialogComponent', () => {
  let component: ExportDialogComponent;
  let fixture: ComponentFixture<ExportDialogComponent>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<ExportDialogComponent>>;
  let mockFlexGrid: grid.FlexGrid;

  beforeEach(async () => {
    dialogRef = jasmine.createSpyObj<
      MatDialogRef<ExportDialogComponent>
    >('MatDialogRef', ['close']);

    mockFlexGrid = {} as grid.FlexGrid;

    await TestBed.configureTestingModule({
      declarations: [ExportDialogComponent],
      providers: [
        {
          provide: MatDialogRef,
          useValue: dialogRef
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            grid: mockFlexGrid
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isExportDisabled', () => {
    it('should disable export when no format is selected', () => {
      component.selectedFormat = undefined;

      expect(component.isExportDisabled()).toBeTrue();
    });

    it('should disable PDF export when no width is selected', () => {
      component.selectedFormat = 'pdf';
      component.selectedWidth = undefined;

      expect(component.isExportDisabled()).toBeTrue();
    });

    it('should enable PDF export when actual width is selected', () => {
      component.selectedFormat = 'pdf';
      component.selectedWidth = 'actual';

      expect(component.isExportDisabled()).toBeFalse();
    });

    it('should enable PDF export when page width is selected', () => {
      component.selectedFormat = 'pdf';
      component.selectedWidth = 'page';

      expect(component.isExportDisabled()).toBeFalse();
    });

    it('should enable Excel export without a width selection', () => {
      component.selectedFormat = 'excel';
      component.selectedWidth = undefined;

      expect(component.isExportDisabled()).toBeFalse();
    });
  });

  describe('onExportDialog', () => {
    beforeEach(() => {
      jasmine.clock().install();
      jasmine.clock().mockDate(
        new Date(2026, 6, 30, 14, 25, 36)
      );
    });

    it('should export Excel with the expected filename', () => {
      const saveAsyncSpy = spyOn(
        gridXlsx.FlexGridXlsxConverter,
        'saveAsync'
      );

      component.selectedFormat = 'excel';

      component.onExportDialog();

      expect(saveAsyncSpy).toHaveBeenCalled();

      const args = saveAsyncSpy.calls.mostRecent().args;

      expect(args[0]).toBe(mockFlexGrid);
      expect(args[2]).toBe(
        'line-items-export-2026-07-30-142536.xlsx'
      );
      expect(dialogRef.close).toHaveBeenCalled();
    });

    it('should export PDF with the expected filename', () => {
      const exportSpy = spyOn(
        gridPdf.FlexGridPdfConverter,
        'export'
      );

      component.selectedFormat = 'pdf';
      component.selectedWidth = 'actual';

      component.onExportDialog();

      expect(exportSpy).toHaveBeenCalled();

      const args = exportSpy.calls.mostRecent().args;

      expect(args[0]).toBe(mockFlexGrid);
      expect(args[1]).toBe(
        'line-items-export-2026-07-30-142536.pdf'
      );
      expect(dialogRef.close).toHaveBeenCalled();
    });

    it('should use ActualSize when actual width is selected', () => {
      const exportSpy = spyOn(
        gridPdf.FlexGridPdfConverter,
        'export'
      );

      component.selectedFormat = 'pdf';
      component.selectedWidth = 'actual';

      component.onExportDialog();

      const options = exportSpy.calls.mostRecent().args[2];

      expect(options.scaleMode).toBe(
        gridPdf.ScaleMode.ActualSize
      );
    });

    it('should use PageWidth when page width is selected', () => {
      const exportSpy = spyOn(
        gridPdf.FlexGridPdfConverter,
        'export'
      );

      component.selectedFormat = 'pdf';
      component.selectedWidth = 'page';

      component.onExportDialog();

      const options = exportSpy.calls.mostRecent().args[2];

      expect(options.scaleMode).toBe(
        gridPdf.ScaleMode.PageWidth
      );
    });
  });

  it('should close the dialog when cancel is selected', () => {
    component.onCancel();

    expect(dialogRef.close).toHaveBeenCalledWith(null);
  });
});