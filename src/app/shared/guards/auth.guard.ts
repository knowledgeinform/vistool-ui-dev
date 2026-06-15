import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import * as _ from 'lodash';
import { filter, Observable } from 'rxjs';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { MessageService } from 'src/app/services/message.service';
import { UserService } from 'src/app/services/user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  userRole;

  constructor(readonly authService: AuthenticationService,
    private router: Router,
    private userService: UserService,
    private messageService: MessageService) { }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    let url: string = state.url;
    if (this.authService.isAuthenticated()) {
      this.userService.setUserData();
    }
    return this.checkLogin(route, url);
  }
  checkLogin(route: ActivatedRouteSnapshot, url: any): boolean {
    if (this.authService.isAuthenticated()) {

      if (!_.isNil(this.userService.getCurrentUser())) {
        this.userService.getCurrentUser()
          .pipe(filter(user => !_.isNil(user) && !_.isNil(user.vistoolUserRole)))
          .subscribe(user => {
            this.userRole = user.vistoolUserRole;
            if (!_.isNil(route.data.role) && !route.data.role.includes(this.userRole)) {
              this.router.navigate(['/list']);
              return false;
            }
          });
      }
      return true;
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: url } });
      if (this.router.url !== '/') {
        const snackbarMessage = 'Unauthorized. Please log in.';
        this.messageService.showSnackBar(snackbarMessage, 'CLOSE', 10000);
      }
      return false;
    }
  }
}
