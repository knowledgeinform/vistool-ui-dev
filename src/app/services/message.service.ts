import { ComponentType } from '@angular/cdk/portal';
import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class MessageService {

  constructor(private snackbar: MatSnackBar,
              private dialog: MatDialog) { }

  public showSnackBar(msg: string, action: string, duration: number = 2000): void {
    this.snackbar.open(msg, action, {duration});
  }

  public showDialog(component:ComponentType<any>, matData: any) {
      const dialogRef = this.dialog.open(component, matData);
      return dialogRef;
  } 
}
