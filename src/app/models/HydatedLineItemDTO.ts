import { LineItemDTO } from './LineItemDTO';
import { WorkItem } from './WorkItem';
export default interface HydratedLineItemDTO extends LineItemDTO {
    workItems: WorkItem[];
}
