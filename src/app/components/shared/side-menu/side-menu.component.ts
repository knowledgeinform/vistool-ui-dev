import { Component, Input, OnInit } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import * as _ from 'lodash';
import { filter } from 'rxjs';
import { MenuConfiguration } from 'src/app/models/component-config/MenuConfiguration';
import { VistoolUserRoleNames } from 'src/app/models/vistooluser/VisToolUserRole';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { MessageService } from 'src/app/services/message.service';
import { UserService } from 'src/app/services/user.service';


@Component({
  selector: 'app-side-menu',
  templateUrl: './side-menu.component.html',
  styleUrls: ['./side-menu.component.css']
})

/**
 * TODO: Add usage of component, this will be useful when we move it to the common library.
 */
export class SideMenuComponent implements OnInit {

  @Input() title: string;
  @Input() hiddenMenuItems: string[];
  @Input() menuItems: MenuConfiguration;
  currentRoute: string = '';
  currentUser;
  showAdminItem = false;

  // TODO: add snackbar
  constructor(
    private messageService: MessageService,
    private authService: AuthenticationService,
    private userService: UserService,
    private router: Router) {}

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd || event instanceof NavigationStart)
    )
    .subscribe( event => {
      this.currentRoute = event['url'];
      _.forEach(this.menuItems.menuConfig, (menuConfig) => {
        _.forEach(menuConfig.menuItems, (item) => this.updateItemHidden(item.label)) 
      });
    });

    this.showAdminMenuItem();
  }

  showAdminMenuItem() {
    if(!_.isNil(this.userService.getCurrentUser())) {
      this.userService.getCurrentUser()
      .pipe(filter(user => !_.isNil(user) && !_.isNil(user.vistoolUserRole)))
      .subscribe(currentUser => {
        this.currentUser = currentUser;

        // This could be refactored later, right now this is necessary because the determination on whether to show the admin icon 
        // or not is directly tied to the request made to the user service. Until the value of this observable is not available we cannot,
        // add/hide the Admin item. See below for the strategy to add the components to the library, and extending them.
        if(!_.isNil(this.currentUser)) {
          this.showAdminItem = (this.currentUser?.vistoolUserRole == VistoolUserRoleNames.ADMIN);
        }

        this.updateItemHidden('Admin');
      });
    }
  }

  routeToCallback(route: string) {
    if ( !_.isEmpty( route.trim() ) ) {
      this.router.navigateByUrl(route);
    }
  }

  updateItemHidden(item: string) {
    if (this.currentRoute.includes('/login')) {
      this.toggleItem(item, !_.isEmpty(item) && !this.hiddenMenuItems.includes( item.toLowerCase()));
    } else {
      if (item === 'Admin') {
        this.toggleItem(item, this.showAdminItem);
      } else {
        this.toggleItem(item, true);
      }
    }
  }

  actionOrRoute(item) {
    if ( !_.isNil(item.route) && !_.isEmpty(item.route) ) {
      this.routeToCallback(item.route);
    }

    if(!_.isNil(item.action) && !_.isEmpty(item.action)) {
      this.actionCallback(item.action);
    }
  }

  // Leaving this comment as I (gonzazm1) was thinking more about how to abstract this code further. 
  // When this is moved to the IST common library, we can suggest this component is used via inheritance.
  // That would give us the flexibility to override any of the methods in this component.
    // Changes to make to allow for that.
    // 1. Change the action in the menu-configuration to be a function.
    // 2. Remove the switch statement, and just execute the action.
  actionCallback(action:string) {
    switch (action){
      case 'logout':
        this.logout();
        break;
      case 'open-support':
        this.openSupport();
        break;
    }
  }

  // FIXME: I would like to create a method called action() that includes a callback with the desired "action" to complete.
  logout() {
    this.authService.logout();
  }

  openSupport() {
    this.messageService.showSnackBar('Feature not yet supported!', 'CLOSE', 5000);
  }

  isDisabled(item):boolean {
    return _.isNil(item.route) && _.isNil(item.action);
  }

  toggleItem(item: string, isVisible:boolean ) {
    if (!isVisible) {
      document.getElementById(`${item}_icon`).classList.add('hidden-item');
    } else {
      document.getElementById(`${item}_icon`).classList.remove('hidden-item');
    }
  }
}
