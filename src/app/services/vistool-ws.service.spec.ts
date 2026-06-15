import { TestBed } from '@angular/core/testing';

import { VistoolWsService } from './vistool-ws.service';
import {AppModule} from '../modules/app.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {BrowserTestingModule} from '@angular/platform-browser/testing';

describe('VistoolWsService', () => {
  let service: VistoolWsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppModule, BrowserTestingModule, HttpClientTestingModule],
    });
    service = TestBed.inject(VistoolWsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
