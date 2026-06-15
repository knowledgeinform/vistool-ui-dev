import { StepDTO } from "./StepDTO";

export class Step implements StepDTO {
    formattedString: string;
    resourceID: string;
    operationType: string;
    sequenceNumber: number;
    status: string;
}