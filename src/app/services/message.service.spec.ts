import { TestBed } from '@angular/core/testing';

import { MessageService } from './message.service';
import {AppModule} from '../modules/app.module';
import { AppMaterialModule } from '../modules/app-material.module';

describe('MessageService', () => {
  let service: MessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppModule, AppMaterialModule]
    });
    service = TestBed.inject(MessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
