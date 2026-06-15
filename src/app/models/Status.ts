import Utils from "./utils/utils";

export enum Status {
    INPROCESS = 'In Process',
    TEST = 'Test',
    COMPLETED = 'Completed',
    ONHOLD = 'On Hold',
    KITAUDIT = 'Kit Audit',
    STOPPED = 'Stopped',
    CHANGED = 'Changed',
}

export const statusDataMap = Utils.getWijmoDataMap(Status);