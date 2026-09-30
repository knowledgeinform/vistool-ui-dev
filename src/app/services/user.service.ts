import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { VisToolUser } from '../models/vistooluser/VistoolUser';
import { VistoolWsService } from './vistool-ws.service';
import * as _ from 'lodash';
import { VistoolUserDTO } from '../models/vistooluser/VistoolUserDTO';
import { filter, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private currentUserBs: BehaviorSubject<VisToolUser> = new BehaviorSubject<VisToolUser>(new VisToolUser());
  public currentUser = this.currentUserBs.asObservable();

  constructor(private vistoolWS: VistoolWsService) {}

  public setUserData(): void {
    this.getUserData().pipe(
      filter((userData) => !_.isNil(userData))
    ).subscribe(userData => {
      this.currentUserBs.next(userData);
    });
  }

  public clearUserData(): void {
    this.currentUserBs.next(null);
  }

  public getUserData(): Observable<VisToolUser> {
    return this.vistoolWS.httpGet<VistoolUserDTO>('user')
      .pipe(map((resultDTO: VistoolUserDTO) => {
        return new VisToolUser().loadFromDTO(resultDTO);
      }));
  }

  public getCurrentUser(): Observable<VisToolUser> {
    return this.currentUser;
  }

  public getEditableFields(): Observable<string[]> {
    return this.vistoolWS.httpGet<string[]>('user/permissions');
  }

  public getRoles(): Observable<string[]> {
    return this.vistoolWS.httpGet<string[]>('roles');
  }

  public getUserByUsername(username: string): Observable<VisToolUser> {
    return this.vistoolWS.httpGet<VistoolUserDTO>('user/' + username)
      .pipe(map((resultDTO: VistoolUserDTO) => {
        return new VisToolUser().loadFromDTO(resultDTO);
      }));
  }

  public saveUserToRoleList(listOfUsersWithRoles: VisToolUser[]): Observable<VisToolUser[]> {
    const dtos = _.map(listOfUsersWithRoles, (user: VisToolUser) => user.asDTO());
    return this.vistoolWS.httpPut<VistoolUserDTO[]>(`user/role`, dtos)
      .pipe(map((resultDTOs: VistoolUserDTO[]) => {
        return _.map(resultDTOs, resultDTO => new VisToolUser().loadFromDTO(resultDTO));
      }));
  }
}