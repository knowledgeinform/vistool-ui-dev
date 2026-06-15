import { Component } from '@angular/core';
import { MenuConfiguration } from 'src/app/models/component-config/MenuConfiguration';
import { appMenuConfiguration } from './app-menu-configuration';
import {ApplicationConstants} from '../../models/application-constants';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent{
  title = ApplicationConstants.APPLICATION_TITLE;
  appMenuConfig: MenuConfiguration;
  hiddenMenuItems = ['notifications', 'settings', 'logout', 'account', 'admin'];

  constructor(private userService: UserService) {
    this.appMenuConfig = appMenuConfiguration;
  }
}
