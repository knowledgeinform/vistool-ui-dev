import { Kit } from './kit.enum';
import { LineItem } from './LineItem';
import { PickAndPlace } from './PickAndPlace';
import { ProductionPlanning } from './ProductionPlanning';
import { Status } from './Status';
import { WorkOrderExists } from './WorkOrderExists';

export interface WorkItemDTO {
    id: number;
    version: number;
    parentLineItem: LineItem;
    linkedWorkOrder: string;
    serialNumber: string;
    revision: string;
    quantity: number;
    quantityComplete: number;
    expedite: boolean;
    balance: number;
    subsystem: string;
    pickAndPlace: PickAndPlace;
    productionPlanning: ProductionPlanning;
    status: Status;
    statusComments: string;
    manufacturingEngineer: string;
    currentTechnician: string;
    programPriority: number;
    technicianPriority: number;
    polymericsPriority: number;
    inspectionPriority: number;
    dateComplete: Date | string;
    kitPartDueDate: Date | string;
    estimateToComplete: Date | string;
    estimateToTest: Date | string;
    estimateReturnToAssembly: Date | string;
    eeeKit: Kit;
    mechKit: Kit;
    comments: string; 
    workOrderExists: WorkOrderExists;
}
