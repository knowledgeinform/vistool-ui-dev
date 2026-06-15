import {AbstractMessage} from "./AbstractMessage";
import {WorkItem} from "../WorkItem";
import {ColumnBinding} from "../component-config/column-binding";
import {VisToolUser} from "../vistooluser/VistoolUser";

export class ConcurrentEditingMessage extends AbstractMessage {
  workItemId: number;
  workItem: WorkItem;
  columnBinding: ColumnBinding;
  value: any;

  constructor(vistoolUser: VisToolUser) {
    super(vistoolUser);
  }
}
