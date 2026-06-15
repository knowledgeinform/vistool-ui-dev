import HydratedLineItemDTO from './HydatedLineItemDTO';
import { LineItem } from './LineItem';
import { WorkItem } from './WorkItem';

export class HydratedLineItem extends LineItem implements HydratedLineItemDTO  {
    workItems: WorkItem[];
}


