import { Injectable } from '@angular/core';
import {RxStomp} from "@stomp/rx-stomp";
import {environment} from '../../environments/environment'
import {Observable} from "rxjs";
import {IMessage} from "@stomp/stompjs";

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private _rxStomp: RxStomp;
  private _topicPrefix: string = "/topic";

  constructor() { }

  /**
   * Connect to the web socket broker
   */
  connect () {
    this._rxStomp = new RxStomp();
    const brokerUrl = environment.webSocketUrl;

    this._rxStomp.configure({
      brokerURL: brokerUrl,
      reconnectDelay: 1000,
    });

    this._rxStomp.activate();
  }

  /**
   * Disconnect from the web socket broker
   * @return Promise<void>
   */
  async disconnect (): Promise<void> {
    return await this._rxStomp.deactivate();
  }

  /**
   * Send a message over the web socket broker subscription
   * @param topic - string literal (i.e. 'status')
   * @param message - any
   */
  publishToTopic (topic: string, message: any) {
    this._rxStomp.publish({
      destination: `${this._topicPrefix}/${topic}`,
      body: JSON.stringify(message)
    });
  }

  /**
   * Subscribe returns the subscription object.
   * Unsubscribe must be called by the user when subscription is no longer needed.
   * Set the call of subscribe to a variable and call unsubscribe on that object.
   * @param topic - string literal (i.e. 'status')
   * @return Observable<IMessage>
   */
  subscribeToTopic (topic: string): Observable<IMessage> {
    return this._rxStomp.watch({destination: `${this._topicPrefix}/${topic}`});
  }

}
