import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';

export interface ErrMsg {
  error?: string;
}

@Injectable({
  providedIn: 'root'
})

export class VistoolWsService {

  constructor(
    public http: HttpClient
  ) { }

  /**
   * Why do we need requests that return observables?
   * If the response from the server is just a status code and there is no body,
   * the value of the response for a promise is null or an error, in the observable the response from
   * the server includes all the headers, as well as the status.
   * NOTE: I have not implemented this yet on this branch. (VIS-211)
   */

  public httpGet<T>(path: string, params?: {[key: string]: any}): Observable<any> {
    return this.http.get(`${environment.apiUrl}/${path}`, params).pipe();
  }

  public httpPost<T>(path: string, body: any, params?: { [key: string]: any }): Observable<any> {
    return this.http.post<T>(`${environment.apiUrl}/${path}`, body, params).pipe();
  }

  public httpPut<T>(path: string, body: any, params?: { [key: string]: any }): Observable<any> {
    return this.http.put<T>(`${environment.apiUrl}/${path}`, body, params).pipe();
  }

  public httpDelete<T>(path: string, idToDelete: string): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/${idToDelete}`).pipe();
  }

}
