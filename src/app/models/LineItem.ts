import { LineItemDTO } from './LineItemDTO';
export class LineItem implements LineItemDTO {
  id: number;
  version: number;
  workAuthorizationNumber: string;
  lineItemNumber: string;
  quantity: number;

  // Date of the latest Work Authorization Change with a Stop Request for this LineItem.
  workAuthorizationChangeStopDate: Date;
  workAuthorizationChangeTADate: Date;
}
