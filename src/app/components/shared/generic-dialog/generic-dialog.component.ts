import { Component, Inject } from '@angular/core';
import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, _closeLegacyDialogVia as _closeDialogVia } from '@angular/material/legacy-dialog';
import { DialogConfiguration } from 'src/app/models/component-config/DialogConfiguration';

@Component({
  selector: 'app-generic-dialog',
  templateUrl: './generic-dialog.component.html',
  styleUrls: ['./generic-dialog.component.css']
})
export class GenericDialogComponent {

  constructor(
    public dialogRef: MatDialogRef<GenericDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public dialogConfig: DialogConfiguration) {
   }

  closeDialog(): void{
    this.dialogRef.close();
  }

  public onCancel() {
    this.dialogRef.close(null);
  }
}
