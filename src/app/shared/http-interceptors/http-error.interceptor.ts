import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MessageService } from '../../services/message.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { Router } from '@angular/router';
import * as _ from 'lodash';


@Injectable({
  providedIn: 'root'
})
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(public messageService: MessageService,
              public authService: AuthenticationService,
              private router: Router) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request)
      .pipe(
        map((event: HttpEvent<any>) => {
          return event;
        }),
        catchError((error: HttpErrorResponse) => {
          let errorMessage = error.error;
          switch (error.status) {
            case 400:
              errorMessage = 'The webservice received a bad request';
              break;
            case 401:
              errorMessage = 'Not authorized to perform this operation'
              break;
            default:
              errorMessage = `An error with status ${error.status} has occurred: ${error.statusText}`;
              break;
          }
          if (error.status === 0) {
            errorMessage = 'No access to webservice';
          }
          this.messageService.showSnackBar(`Error: ${errorMessage}`, 'CLOSE', 10000);
          if (error.status === 401 || error.status === 403) {
            this.authService.logoutWithRedirect(this.router.url);
          }
          return throwError(() => new HttpErrorResponse(error));
        })
      );
  }

}
