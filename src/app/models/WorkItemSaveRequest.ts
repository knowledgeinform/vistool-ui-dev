import { WorkItem } from './WorkItem';

export interface WorkItemSaveRequest {
  workItem: WorkItem;
  originalWorkItem: WorkItem;
}
