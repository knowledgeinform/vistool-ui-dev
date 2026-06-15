import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomErrorMatcher } from 'src/app/models/utils/CustomErrorMatcher';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UserService } from 'src/app/services/user.service';
import {ApplicationConstants} from '../../../models/application-constants';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  title = ApplicationConstants.APPLICATION_TITLE;
  credentials = {username: '', password: ''};
  returnUrl: string;
  isAuthenticating: boolean = false;

  matcher = new CustomErrorMatcher();

  usernameFormControl: UntypedFormControl = new UntypedFormControl('', [
    Validators.required
  ]);
  passwordFormControl: UntypedFormControl = new UntypedFormControl('', [
    Validators.required
  ]);

  constructor(
    private route: ActivatedRoute,
    private authService: AuthenticationService,
    private userService: UserService,
    private router: Router)
  { }

  ngOnInit(): void {
    // The value of the return url will be either the current route or the default '/' route.
    this.returnUrl = this.route.snapshot.queryParams[`returnUrl`] || '/';
  }

  login(): void {
    this.isAuthenticating = true;
    // Use /login endpoint to authenticate
    this.credentials.username = this.usernameFormControl.value;
    this.credentials.password = this.passwordFormControl.value;
    this.authService.authenticate(this.credentials)
      .subscribe({
        next: response => {
          if (response.status === 204) {
            this.authService.setAuthenticated(true);
            setTimeout(() => {
              this.router.navigateByUrl(this.returnUrl);
            }, 1000)
          }
        },
        error: error => {
          this.isAuthenticating = false;
          this.authService.setAuthenticated(false);
        }
      });
    // Errors will be handled by HTTP interceptors

  }

}
