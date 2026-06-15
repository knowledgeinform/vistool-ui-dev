import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ColumnLayout } from 'src/app/models/ColumnLayout';
import { ColumnLayoutService } from 'src/app/services/column-layout.service';
import { UserService } from 'src/app/services/user.service';
// @Component({
//   selector: 'app-column-layout-dialog',
//   templateUrl: './column-layout-dialog.component.html',
//   styleUrls: ['./column-layout-dialog.component.css']
// })
// export class ColumnLayoutDialogComponent {
//   flex: any;

//   constructor(@Inject(MAT_DIALOG_DATA) public data, public dialogRef: MatDialogRef<ColumnLayoutDialogComponent>,
//     private formBuilder: FormBuilder, private columnLayoutService: ColumnLayoutService, private userService: UserService) {

//     this.flex = this.data.flex;
//   }

//   currentColumnLayoutConfigFormGroup = this.formBuilder.group(
//     {
//       columnLayoutConfigName: ['', [Validators.required]]
//     }
//   )

//   onCancel() {
//     this.dialogRef.close(null);
//   }

//   onSave() {
//     this.userService.getCurrentUser().subscribe((user) => {
//       let columnLayout = new ColumnLayout();
//       columnLayout.userId = user.employeeId;
//       columnLayout.name = this.currentColumnLayoutConfigFormGroup.get("columnLayoutConfigName").value;
//       columnLayout.columnLayoutJson = this.flex.columnLayout;
//       columnLayout.visible = true;

//       this.columnLayoutService.saveColumnLayout(columnLayout).subscribe((layouts) => {
//         this.dialogRef.close(null);
//         console.log(layouts);
//       });
//     });


//   }
// }
