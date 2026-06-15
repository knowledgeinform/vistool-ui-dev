import { NgModule } from '@angular/core';

import { ListComponent } from '../components/line-items/list/list.component';
import { LineItemDetailComponent } from '../components/line-items/line-item-detail/line-item-detail.component';
import { PickAndPlaceComponent } from '../components/pick-and-place/pick-and-place.component';
import { List2Component } from '../components/line-items/list2/list-2.component';
import { LoginComponent } from '../components/shared/login/login.component';
import { AuthGuard } from '../shared/guards/auth.guard';
import {AdminComponent} from '../components/shared/admin/admin.component';
import { RouterModule, Routes } from '@angular/router';
import { VistoolUserRoleNames } from '../models/vistooluser/VisToolUserRole';

const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'list',
    component: ListComponent,
    canActivate: [AuthGuard],
    data: { role: [VistoolUserRoleNames.VIEWER, VistoolUserRoleNames.ADMIN, VistoolUserRoleNames.COMMENTER, VistoolUserRoleNames.EDITOR] }
  },
  {
    path: 'list2',
    component: List2Component,
    canActivate: [AuthGuard]
  },
  {
    path: 'pick-and-place',
    component: PickAndPlaceComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'line-item',
    component: LineItemDetailComponent,
    canActivate: [AuthGuard]
  },
  // following should be placed last since they are least specific routes
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [AuthGuard],
    data: { role: [VistoolUserRoleNames.ADMIN] }
  },
  {
    path: '**',
    redirectTo: 'list',
    data: { role: [VistoolUserRoleNames.VIEWER, VistoolUserRoleNames.ADMIN, VistoolUserRoleNames.COMMENTER, VistoolUserRoleNames.EDITOR] }
  },
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
    data: { role: [VistoolUserRoleNames.VIEWER, VistoolUserRoleNames.ADMIN, VistoolUserRoleNames.COMMENTER, VistoolUserRoleNames.EDITOR] }
  }
];

@NgModule({
  exports: [RouterModule],
  declarations: [],
  imports: [RouterModule.forRoot(routes,
    {
      anchorScrolling: 'enabled'
    })
  ]
})
export class AppRoutingModule { }
