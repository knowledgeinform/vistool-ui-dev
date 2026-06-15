import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { LocalStorageService } from './local-storage.service';
import { UserService } from './user.service';
import { VistoolWsService } from './vistool-ws.service';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  localStorageVarName = 'isAuthenticated';

  constructor(private vistoolWsService: VistoolWsService,
              private localStorageService: LocalStorageService,
              private userService: UserService,
              private router: Router)
  {
  }

  // Since the web service does not return JSON (only status) request need to be an observable
  // https://angular.io/guide/http#requesting-non-json-data
  authenticate(credentials): Observable<any> {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);
    return this.vistoolWsService.httpPost<any>('login', formData, {observe: 'response'});
  }

  logout(): void {
    this.logoutWithRedirect('/');
  }

  logoutWithRedirect(redirectUrl: string): void {
    this.localStorageService.removeData(this.localStorageVarName);
    this.userService.clearUserData();
    this.vistoolWsService.httpPost<any>('logout', {}, {observe: 'response'}).subscribe(() => {
      if (!redirectUrl.includes('login'))
        this.router.navigate(['/login'], {queryParams: {returnUrl: redirectUrl}});
    });
  }

  setAuthenticated(authenticated: boolean): void {
    this.localStorageService.setData(this.localStorageVarName, authenticated);
  }

  isAuthenticated(): boolean {
    const isAuthenticatedString = this.localStorageService.getData(this.localStorageVarName);
    if (!isAuthenticatedString) {
      return false;
    }
    return isAuthenticatedString.toLowerCase() === 'true';
  }

}
