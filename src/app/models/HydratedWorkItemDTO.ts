import { Step } from './Step';
import { WorkItemDTO } from './WorkItemDTO';

export interface HydratedWorkItemDTO extends WorkItemDTO {
     workAuthorizationPartNumber: string;
     workOrderSerialNumber: string;
     workAuthorizationRevision: string;
     workAuthorizationDescription: string;
     workAuthorizationDepartmentID: string;
     workAuthorizationFlowId: string;
     workAuthorizationCustomer: string;
     workAuthorizationTaskAuthorization: string;
     workAuthorizationDueDate: Date;
     workAuthorizationSubmitDate: Date;
     workOrderNumber: string;
     
     // Fields hydrated from VeWoOps
     currentStep: Step | string;
     nextSteps: Step[] | string;
}