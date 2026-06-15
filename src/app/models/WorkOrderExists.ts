import Utils from "./utils/utils";

export enum WorkOrderExists {
    CREATED_AND_APPROVED = 'Y',
    CREATED_AWAITING_APPROVAL = 'y',
    NOT_CREATED = 'N',
    PARTIAL_STEPS = 'P'
}

export const workOrderExistsStatusMap = Utils.getWijmoDataMap(WorkOrderExists);