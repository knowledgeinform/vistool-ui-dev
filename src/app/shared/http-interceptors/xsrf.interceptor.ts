import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpXsrfTokenExtractor } from '@angular/common/http';
import { Injectable } from '@angular/core';
import * as _ from 'lodash';
import { Observable } from 'rxjs';

@Injectable()
export class XsrfInterceptor implements HttpInterceptor {

    constructor(private xsrfExtractor: HttpXsrfTokenExtractor) {}

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const requestMethod = request.method.toLowerCase();
        const methodsToCheck = ['post', 'put', 'delete'];
        if (requestMethod && methodsToCheck.includes(requestMethod) ) {
            const headerName = 'X-XSRF-TOKEN';
            const token = this.xsrfExtractor.getToken() as string;
            if (!_.isNull(token) && !request.headers.has(headerName)) {
                // Clone the request;
                request = request.clone({headers: request.headers.set(headerName, token) });
            }
        }
        return next.handle(request);
    }
}
