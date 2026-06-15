import { HydratedWorkItemDTO } from './HydratedWorkItemDTO';
import { Step } from './Step';
import { WorkItem } from './WorkItem';

export class HydratedWorkItem extends WorkItem implements HydratedWorkItemDTO {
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
    currentStep: Step | string;
    nextSteps: Step[] | string;
    tooltip?: any; // optional tooltip; not part of actual work item - used by wijmo table in concurrent editing
}
