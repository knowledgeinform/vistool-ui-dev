import { TestBed } from '@angular/core/testing';

import {AppModule} from '../modules/app.module';
import { customMatchers } from '../test/custom-matchers';
import { ColumnLayoutInternalService } from './column-layout-internal.service';
import { LocalStorageService } from './local-storage.service';
import { MessageService } from './message.service';
import * as _ from 'lodash';
import { ApplicationConstants } from '../models/application-constants';
import { UserService } from './user.service';
import { ColumnLayoutService } from './column-layout.service';

describe('ColumnLayoutInternalService', () => {
  let service: ColumnLayoutInternalService;
  let localStorageServiceSpy: jasmine.SpyObj<LocalStorageService>;
  let messageServiceSpy: jasmine.SpyObj<MessageService>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let columnLayoutServiceSpy: jasmine.SpyObj<ColumnLayoutService>;
  let mockedLocalStorage: object;

  beforeEach(() => {
    const localStorageSpy = jasmine.createSpyObj('LocalStorageService', ['setData', 'getData']);
    const messageSpy = jasmine.createSpyObj('MessageService', ['showSnackBar', 'showDialog']);
    const userSpy = jasmine.createSpyObj('UserService', ['getCurrentUser']);
    const columnLayoutSpy = jasmine.createSpyObj('ColumnLayoutService', ['getColumnLayoutsByUsername', 'getColumnLayoutsByVisibility']);
    jasmine.addMatchers(customMatchers);

    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: LocalStorageService, useValue: localStorageSpy },
        { provide: MessageService, useValue: messageSpy },
        { provide: UserService, useValue: userSpy },
        { provide: ColumnLayoutService, useValue: columnLayoutSpy },
      ]
    });

    service = TestBed.inject(ColumnLayoutInternalService);
    localStorageServiceSpy = TestBed.inject(LocalStorageService) as jasmine.SpyObj<LocalStorageService>;
    messageServiceSpy = TestBed.inject(MessageService) as jasmine.SpyObj<MessageService>;
    userServiceSpy = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    columnLayoutServiceSpy = TestBed.inject(ColumnLayoutService) as jasmine.SpyObj<ColumnLayoutService>;
    mockedLocalStorage = {};

    localStorageServiceSpy.getData.and.callFake((key) => {
      return _.get(mockedLocalStorage, key);
    });

    localStorageServiceSpy.setData.and.callFake((key, value) => {
      _.set(mockedLocalStorage, key, JSON.stringify(value));
    });

  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set pinned columns', () => {
    let pinned = 10;
    service.setPinnedColumns(10);

    let pinnedObjectEntry = {[ApplicationConstants.PIN_LAYOUT]: pinned.toString()}
    expect(mockedLocalStorage).toEqual(jasmine.objectContaining(pinnedObjectEntry))

  });

  it('should get pinned columns', () => {
    let pinned = service.getPinnedColumns();
    expect(pinned).toEqual(service.DEFAULT_PINNED_COLUMNS);

    let pinnedObjectEntry = {[ApplicationConstants.PIN_LAYOUT]: service.DEFAULT_PINNED_COLUMNS.toString()}
    expect(mockedLocalStorage).toEqual(jasmine.objectContaining(pinnedObjectEntry))

  });

  it('should set column layout', () => {
    let layout = [{test: 'test'}];
    service.setColumnLayout(JSON.stringify(layout));

    let layoutObjectEntry = {[ApplicationConstants.COLUMN_LAYOUT]: JSON.stringify(layout)};
    expect(mockedLocalStorage).toEqual(jasmine.objectContaining(layoutObjectEntry));
  });

  it('should get column layout', () => {
    expect(service.getColumnLayoutFromLocalStorage()).toBeNull();
  });

  it('should set column state', () => {
    let columnLayout = JSON.stringify({columns: [{test: 'test'}]});
    service.saveColumnState(columnLayout, 2);
    expect(messageServiceSpy.showDialog).toHaveBeenCalled();

    service.saveColumnState(columnLayout, 3);
    expect(messageServiceSpy.showSnackBar).toHaveBeenCalled();

  });
});
