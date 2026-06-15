import { HydratedWorkItem } from './HydratedWorkItem';

export interface WorkItemConflict {
  workItemId: number;
  conflictingFields: string[];
  latestHydratedWorkItem: HydratedWorkItem;
  message: string;
}
