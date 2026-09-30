import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { VistoolUserRoleNames } from '../../../models/vistooluser/VisToolUserRole';
import { UserService } from '../../../services/user.service';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { VisToolUser } from '../../../models/vistooluser/VistoolUser';
import { MessageService } from 'src/app/services/message.service';
import { delay, filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements AfterViewInit, OnDestroy {

  VistoolUserRoleNames = VistoolUserRoleNames;
  public usersToAssignRolesTo: VisToolUser[] = [];
  public userSearchQuery: string = '';
  public availableRoles: string[] = [];
  currentUser;
  subscriptions: Subscription[] = [];
  public pageIsLoaded: boolean = false;

  constructor(public userService: UserService,
    private router: Router,
    private messageService: MessageService
  ) {

    this.subscriptions.push(
      this.userService.getCurrentUser()
        .pipe(
          delay(1000),
          filter(user => !_.isNil(user) && !_.isNil(user.vistoolUserRole))
        )
        .subscribe(currentUser => {
          this.currentUser = currentUser;
        })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  ngAfterViewInit() {
    this.pageIsLoaded = false;
    setTimeout(() => {
      this.userService.getCurrentUser().subscribe((user) => {
        if (_.isNil(user) || _.isNil(user.vistoolUserRole) || user.vistoolUserRole !== VistoolUserRoleNames.ADMIN) {
          this.router.navigate(['/**']);
        } else {
          this.userService.getRoles().subscribe((roles) => {
            this.availableRoles = roles;
            this.pageIsLoaded = true;
          });
        }
      });
    }, 5000);
  }

  retrieveUserByUsername(): void {
    if (_.isNil(this.userSearchQuery) || _.isEmpty(this.userSearchQuery.trim())) {
      let errorMsg = `Please enter a user's 5-2-1.`;
      return this.messageService.showSnackBar(errorMsg, 'CLOSE', 5000);
    }

    if (this.currentUser.username === this.userSearchQuery) {
      let errorMsg = `Invalid operation: Cannot change own permissions.`;
      return this.messageService.showSnackBar(errorMsg, 'CLOSE', 5000);
    }

    this.userService.getUserByUsername(this.userSearchQuery).subscribe(
      userWithRole => {
        this.usersToAssignRolesTo.push(userWithRole);
        this.userSearchQuery = '';
      });
  }

  removeUserFromAssignments(userBeingAssigned: VisToolUser): void {
    this.usersToAssignRolesTo = _.filter(this.usersToAssignRolesTo, (user: VisToolUser) => user.username !== userBeingAssigned.username);
  }

  saveUserAssignments(): void {
    this.userService.saveUserToRoleList(this.usersToAssignRolesTo).subscribe(assignedUsers => {
      _.forEach(this.usersToAssignRolesTo, user => {
        const foundUser = _.filter(assignedUsers, changedUser => user.username === changedUser.username);
        if (foundUser) {
          _.assign(user, foundUser);
          let message = 'Roles saved!';
          this.messageService.showSnackBar(message, 'CLOSE', 10000);
        }
      });
    });
  }
}