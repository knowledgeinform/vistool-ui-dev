import { Component } from '@angular/core';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UserService } from 'src/app/services/user.service';
import {VistoolUserRoleNames} from '../../../models/vistooluser/VisToolUserRole';
import {ApplicationConstants} from '../../../models/application-constants';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {

  VistoolUserRoleNames = VistoolUserRoleNames;
  title = ApplicationConstants.APPLICATION_TITLE;

  constructor(public authService: AuthenticationService,
              public userService: UserService) {
  }

  public logout(): void {
    this.authService.logout();
  }
}
