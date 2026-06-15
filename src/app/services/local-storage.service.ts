import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  constructor() {
   }

  setData(key: string, value: any): void {
   const jsonData = JSON.stringify(value);
   localStorage.setItem(key, jsonData);
  }

  getData(key: string): any {
    return localStorage.getItem(key);
  }

  removeData(key: string): void {
    localStorage.removeItem(key);
  }
}
