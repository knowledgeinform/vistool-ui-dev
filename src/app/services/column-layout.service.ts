import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ColumnLayout } from '../models/ColumnLayout';
import { VistoolWsService } from './vistool-ws.service';
import * as _ from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class ColumnLayoutService {

  COLUMN_LAYOUT_ENDPOINT = 'ColumnLayout';

  constructor(private http: HttpClient,
    private vistoolWS: VistoolWsService
  ) { }

  getColumnLayoutsByUsername(username: string): Observable<ColumnLayout[]> {
    return this.vistoolWS.httpGet<ColumnLayout[]>(this.COLUMN_LAYOUT_ENDPOINT + `/User/${username}`)
    .pipe(map(elements => {
      return _.map(elements, element => new ColumnLayout().loadFromDTO(element));
    }));
  }

  getColumnLayoutsByVisibility(visibility: boolean): Observable<ColumnLayout[]> {
    return this.vistoolWS.httpGet<ColumnLayout[]>(this.COLUMN_LAYOUT_ENDPOINT + `/Visibility/${visibility}`)
    .pipe(map(elements => {
      return _.map(elements, element => new ColumnLayout().loadFromDTO(element));
    }));
  }

  saveColumnLayout(columnLayout: ColumnLayout): Observable<ColumnLayout[]> {
    return this.vistoolWS.httpPost(this.COLUMN_LAYOUT_ENDPOINT, columnLayout);
  }

}
