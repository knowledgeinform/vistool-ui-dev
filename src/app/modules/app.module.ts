import { HttpClientModule, HttpClientXsrfModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { setLicenseKey } from '@grapecity/wijmo';
import * as wjCore from '@grapecity/wijmo';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjGridFilterModule } from '@grapecity/wijmo.angular2.grid.filter';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import { AppComponent } from '../components/app/app.component';
import { LineItemDetailComponent } from '../components/line-items/line-item-detail/line-item-detail.component';
import { ListComponent } from '../components/line-items/list/list.component';
import { SplitDialogComponent } from '../components/line-items/list/split-dialog/split-dialog.component';
import { ExportDialogComponent } from "../components/line-items/list/export-dialog/export-dialog.component";
import { List2Component } from '../components/line-items/list2/list-2.component';
import { PickAndPlaceComponent } from '../components/pick-and-place/pick-and-place.component';
import { GenericDialogComponent } from '../components/shared/generic-dialog/generic-dialog.component';
import { HeaderComponent } from '../components/shared/header/header.component';
import { LoginComponent } from '../components/shared/login/login.component';
import { AdminComponent } from '../components/shared/admin/admin.component';
import { SideMenuComponent } from '../components/shared/side-menu/side-menu.component';
import { interceptorProviders } from '../models/utils/interceptors';
import { AppMaterialModule } from './app-material.module';
import { AppRoutingModule } from './app-routing.module';
import { ColumnPickerComponent } from '../components/line-items/list/column-picker/column-picker.component';
import { UserService } from '../services/user.service';
import { DetailsSidenavComponent } from '../components/line-items/list/details-sidenav/details-sidenav.component';
import { ReactiveFormsModule } from '@angular/forms'
import { QuantityChangeDialogComponent } from '../components/line-items/list/quantity-change-dialog/quantity-change-dialog.component';
import { ColumnLayoutPickerComponent } from '../components/line-items/list/column-layout/column-layout-picker/column-layout-picker.component';
import { ConflictResolutionDialogComponent } from '../components/line-items/list/conflict-resolution-dialog/conflict-resolution-dialog.component';
// import { ColumnLayoutDialogComponent } from '../components/line-items/list/column-layout/column-layout-dialog/column-layout-dialog.component';

// FIXME: have the license key sourced from a text file (see assets/data/wijmo-license.txt);
setLicenseKey('vistool-prod.jhuapl.edu|vistool-test.jhuapl.edu|vistool-dev.jhuapl.edu|vistool.jhuapl.edu,426153165375976#B0JYXM4IiOiQWSiwSfdtlOicGbmJCLiEjd4IDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TPnRjRwcGRoJFd6BDdTFUWzkmTSxmdLlHZDRWNYd6a4hWcq36b4ATRPlXM4oHev4WSYpGTvpVS4VFOZVmdDJWeLZUYZJEO6MmTVdGewcGNX3yRMRETXhHNBxGOrQGd6l6c6tSY8lXa8QXNzZ5Q4oGc7M7R0dXd0pXO7c6LWZFTJpmYRJVQXtyMIpFakx6Y4hGc5xkeW54ZUBnetd6dtpUcaFUUHN6cSdnUF3EZ0tSMNVFVNV4a7RUQxwkNkNzMppEa7Z5QxhHVVhzZ6skc4ITRWFVUvMUTnxGNzBTeMVEOaJlNvVnNEZkRTVkY6lVOz5GeXJ5dLdWMENGT4RUR6glSwcGd6Q6TnVUZtJVTJtiUNt6aU54N6kEd8pkY4VHaNlUUDdGVhFnd7ZEZ0JnWr4kRShEeCdVSjV4LFNmRzQkNs5GM7FHS8o6cMRGcKJzcnpUWRJkaTZHZiojITJCLiQTQBNTRCZzMiojIIJCL9YTM6YzM5cjM0IicfJye#4Xfd5nIJBjMSJiOiMkIsIibvl6cuVGd8VEIgQXZlh6U8VGbGBybtpWaXJiOi8kI1xSfiUTSOFlI0IyQiwiIu3Waz9WZ4hXRgAicldXZpZFdy3GclJFIv5mapdlI0IiTisHL3JyS7gDSiojIDJCLi86bpNnblRHeFBCI73mUpRHb55EIv5mapdlI0IiTisHL3JCNGZDRiojIDJCLi86bpNnblRHeFBCIQFETPBCIv5mapdlI0IiTisHL3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTisHL3JSV8cTQiojIDJCLi86bpNnblRHeFBCI4JXYoNEbhl6YuFmbpZEIv5mapdlI0IiTis7W0ICZyBlIsISMwgjMyEDI5ITMxQjMwIjI0ICdyNkIsISdkVmLsBXY5hmauw6bvR7cpZHL5RWZuwGchVHaq9idlRWLs36b4NXa6xSdkVmLsBXY5hmauQ7clRXLs36b4NXa6xSdkVmLsBXY5hmauQ6byBXLs36b4NXa6JiOiMXbEJCLikHdpNnclZXauVFIz9WarB7bIBycuh6bKJiOiEmTDJCLiYzN9UzNzUjNtMXN');

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    ListComponent,
    LineItemDetailComponent,
    PickAndPlaceComponent,
    List2Component,
    LoginComponent,
    GenericDialogComponent,
    SplitDialogComponent,
    ExportDialogComponent,
    QuantityChangeDialogComponent,
    ConflictResolutionDialogComponent,
    AdminComponent,
    SideMenuComponent,
    ColumnPickerComponent,
    DetailsSidenavComponent,
    ColumnLayoutPickerComponent,
    // ColumnLayoutDialogComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    AppMaterialModule,
    BrowserAnimationsModule,
    HttpClientModule,
    WjGridModule,
    WjGridFilterModule,
    WjInputModule,
    HttpClientModule,
    HttpClientXsrfModule.withOptions({
      cookieName: 'XSRF-TOKEN',
      headerName: 'X-XSRF-TOKEN'
    }),
    ReactiveFormsModule,
  ],
  exports: [
    AppMaterialModule,
    AppRoutingModule
  ],
  providers: [interceptorProviders, UserService, HttpClientModule],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor() {
    const calendar = (wjCore as any).culture?.Globalize?.calendar;
    if (calendar) {
      // Wijmo uses 2029 as the maximum year for 2-digit years, so extend this to 2099
      calendar.twoDigitYearMax = 2099;
    }
  }
}
