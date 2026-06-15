import { WorkItem } from "../models/WorkItem";
import { ColumnBinding } from "../models/component-config/column-binding";
import { ConcurrentEditingMessage } from "../models/concurrent-editing/ConcurrentEditingMessage";
import { VisToolUser } from "../models/vistooluser/VistoolUser";

export class ConcurrentEditingOrderSavedMock extends ConcurrentEditingMessage {

    constructor(vistoolUser: VisToolUser, workItemId: number, workItem: WorkItem, columnBinding: ColumnBinding, value: any) {
        super(vistoolUser);
        this.workItem = workItem;
        this.workItemId = workItemId;
        this.columnBinding = columnBinding;
        this.value = value;
    }
}

export class ConcurrentEditingEditStartMock extends ConcurrentEditingMessage {

    constructor(vistoolUser: VisToolUser, workItemId: number, workItem: WorkItem, columnBinding: ColumnBinding, value: any) {
        super(vistoolUser);
        this.workItem = workItem;
        this.workItemId = workItemId;
        this.columnBinding = columnBinding;
        this.value = value;
    }
}

export class ConcurrentEditingEditEndMock extends ConcurrentEditingMessage {
   
    constructor(vistoolUser: VisToolUser, workItemId: number, workItem: WorkItem, columnBinding: ColumnBinding, value: any) {
        super(vistoolUser);
        this.workItem = workItem;
        this.workItemId = workItemId;
        this.columnBinding = columnBinding;
        this.value = value;
    }
}
