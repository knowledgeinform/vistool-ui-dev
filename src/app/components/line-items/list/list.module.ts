import {NgModule} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppRoutingModule } from 'src/app/modules/app-routing.module';
import { ListService } from '../../../services/list.service';
import {AppMaterialModule} from '../../../modules/app-material.module';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjGridFilterModule } from '@grapecity/wijmo.angular2.grid.filter';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import {VistoolWsService} from '../../../services/vistool-ws.service';
import { ColumnLayoutService } from 'src/app/services/column-layout.service';
import { ColumnLayoutInternalService } from 'src/app/services/column-layout-internal.service';
import { ColumnLayoutPickerComponent } from './column-layout/column-layout-picker/column-layout-picker.component';

@NgModule({
  imports: [CommonModule, AppRoutingModule, AppMaterialModule, WjGridModule,
    WjGridFilterModule,
    WjInputModule],
  providers: [ListService, VistoolWsService, ColumnLayoutService, ColumnLayoutInternalService],
  declarations: [
    
  ],
})
export class ListModule {
}
