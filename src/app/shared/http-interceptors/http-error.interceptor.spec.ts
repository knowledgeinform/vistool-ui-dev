import { HttpRequest, HTTP_INTERCEPTORS } from "@angular/common/http";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import { Observable, throwError } from "rxjs";
import { AppModule } from "src/app/modules/app.module";
import { AuthenticationService } from "src/app/services/authentication.service";
import { MessageService } from "src/app/services/message.service";
import { HttpErrorInterceptor } from "./http-error.interceptor";

describe('HttpErrorInterceptor', () => {
  let interceptor: HttpErrorInterceptor;
  let messageServiceSpy: jasmine.SpyObj<MessageService>;
  let authenticationServiceSpy: jasmine.SpyObj<AuthenticationService>;
  let routerServiceSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    let messageSpy = jasmine.createSpyObj('MessageService', ['showSnackBar']);
    let authenticationSpy = jasmine.createSpyObj('AuthenticationService', ['logoutWithRedirect']);
    let routerSpy = jasmine.createSpyObj('Router', [], {url: '/test'});

    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },
        { provide: MessageService, useValue: messageSpy },
        { provide: AuthenticationService, useValue: authenticationSpy },
        { provide: Router, useValue: routerSpy },
      ]
    });

    interceptor = TestBed.inject(HttpErrorInterceptor);
    messageServiceSpy = TestBed.inject(MessageService) as jasmine.SpyObj<MessageService>;
    authenticationServiceSpy = TestBed.inject(AuthenticationService) as jasmine.SpyObj<AuthenticationService>;
    routerServiceSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;

  });

  it('should warn the user on error', (done: DoneFn) => {
    let httpHandlerSpy = jasmine.createSpyObj('HttpHandler', ['handle']);
    httpHandlerSpy.handle.and.returnValue(throwError({message: 'test'}));

    interceptor.intercept(null, httpHandlerSpy).subscribe({
      next: () => {fail()},
      error: (err) => {
        expect(messageServiceSpy.showSnackBar).toHaveBeenCalled();
        done();
      },
    });
  });

  it('should logout on 401 error', (done: DoneFn) => {
    let httpHandlerSpy = jasmine.createSpyObj('HttpHandler', ['handle']);
    httpHandlerSpy.handle.and.returnValue(throwError({status: 401}));

    interceptor.intercept(null, httpHandlerSpy).subscribe({
      next: () => {fail()},
      error: (err) => {
        expect(authenticationServiceSpy.logoutWithRedirect).toHaveBeenCalled();
        expect(messageServiceSpy.showSnackBar).toHaveBeenCalled();
        done();
      },
    });
  });
});
