import { HydratedWorkItem } from './HydratedWorkItem';
import { WorkItemConflict } from './WorkItemConflict';

export interface WorkItemBatchSaveResponse {
  savedWorkItems: HydratedWorkItem[];
  conflicts: WorkItemConflict[];
}
