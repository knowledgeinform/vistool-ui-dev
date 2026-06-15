import { Injectable } from '@angular/core';
import * as _ from 'lodash';
import { isString } from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class SessionStorageService {

  constructor() { }

  setData(key: string, value: Object): void {
    if(_.isNil(sessionStorage.getItem(key))) {
      sessionStorage.setItem(key, JSON.stringify(value));
    }
  }
  
  getData(key: string): string {
    return sessionStorage.getItem(key);
  }

  removeData(key: string): void {
      sessionStorage.removeItem(key);
  }
}
