export interface LineItemDTO {
  id: number;
  version: number;
  workAuthorizationNumber: string;
  lineItemNumber: string;
  quantity: number;

  workAuthorizationChangeStopDate: Date;
  workAuthorizationChangeTADate: Date;
}

