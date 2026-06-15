import { HTTP_INTERCEPTORS } from '@angular/common/http';

import { XsrfInterceptor } from 'src/app/shared/http-interceptors/xsrf.interceptor';
import { HttpErrorInterceptor } from 'src/app/shared/http-interceptors/http-error.interceptor';
import { AuthenticationInterceptor } from 'src/app/shared/http-interceptors/authentication.interceptor';

export const interceptorProviders =
[
    { provide: HTTP_INTERCEPTORS, useClass: XsrfInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: AuthenticationInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true }
];
