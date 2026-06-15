import { TestBed } from '@angular/core/testing';

import {AppModule} from '../modules/app.module';
import { customMatchers } from '../test/custom-matchers';
import { ColumnLayoutInternalService } from './column-layout-internal.service';
import { LocalStorageService } from './local-storage.service';
import { MessageService } from './message.service';
import * as _ from 'lodash';
import { ApplicationConstants } from '../models/application-constants';

 describe('ColumnLayoutService', () => {
  let service: ColumnLayoutInternalService;
  let localStorageServiceSpy: jasmine.SpyObj<LocalStorageService>;
  let messageServiceSpy: jasmine.SpyObj<MessageService>;
  let mockedLocalStorage: object;

  beforeEach(() => {
    const localStorageSpy = jasmine.createSpyObj('LocalStorageService', ['setData', 'getData']);
    const messageSpy = jasmine.createSpyObj('MessageService', ['showSnackBar', 'showDialog']);
    jasmine.addMatchers(customMatchers);

    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        ColumnLayoutInternalService,
        { provide: LocalStorageService, useValue: localStorageSpy },
        { provide: MessageService, useValue: messageSpy },
      ]
    });

    service = TestBed.inject(ColumnLayoutInternalService);
    localStorageServiceSpy = TestBed.inject(LocalStorageService) as jasmine.SpyObj<LocalStorageService>;
    messageServiceSpy = TestBed.inject(MessageService) as jasmine.SpyObj<MessageService>;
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
