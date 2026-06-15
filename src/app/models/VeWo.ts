import { Local } from "./local";
import { VeWoDTO } from "./VeWoDTO";

export class VeWo extends Local<VeWoDTO, VeWo> {
    workOrderBaseID: string = null;
    workOrderChargeGroup: string = null;
    workOrderHardwareLevel: string = null;
    workOrderLotID: string = null;
    workOrderOriginalWorkOrderNumber: string = null;
    workOrderSerialNumber: string = null;
    workOrderSplitID: string = null;
    workOrderSubID: string = null;
    workOrderTimestamp: string = null;
    workOrderWorkAuthorizationNumber: string = null;
    workOrderWbsCode: string = null;
    workOrderAssignee: string = null;
    workOrderNumber: string = null;
    workOrderCreateDate: Date = null;
    workOrderCustomer: string = null;
    workOrderDescription: string = null;
    workOrderPlanner: string = null;
    workOrderStatus: string = null;
    workOrderWbsProject: string = null;
    workOrderPartID: string = null;
    
    public loadFromDTO(dto: VeWoDTO): this {
        if (!dto) return this;

        this.workOrderBaseID = dto.baseID;
        this.workOrderChargeGroup = dto.chargeGroup;
        this.workOrderHardwareLevel = dto.hardwareLevel;
        this.workOrderLotID = dto.lotID;
        this.workOrderOriginalWorkOrderNumber = dto.originalWorkOrder;
        this.workOrderSerialNumber = dto.serialNumber;
        this.workOrderSplitID = dto.splitID;
        this.workOrderSubID = dto.subID;
        this.workOrderTimestamp = dto.timestamp;
        this.workOrderWorkAuthorizationNumber = dto.workAuthorization;
        this.workOrderWbsCode = dto.wbsCode;
        this.workOrderAssignee = dto.workOrderAssignee;
        this.workOrderNumber = dto.workOrderNumber;
        this.workOrderCreateDate = new Date(dto.createDate);
        this.workOrderCustomer = dto.customer;
        this.workOrderDescription = dto.description;
        this.workOrderPlanner = dto.planner;
        this.workOrderStatus = dto.status;
        this.workOrderWbsProject = dto.wbsProject;
        this.workOrderPartID = dto.partID;

        return this;
    }
    public asDTO(): VeWoDTO {
        const dto: Required<VeWoDTO> = {
            baseID: this.workOrderBaseID,
            chargeGroup: this.workOrderChargeGroup,
            createDate: this.workOrderCreateDate.toISOString(),
            customer: this.workOrderCustomer,
            description: this.workOrderDescription,
            hardwareLevel: this.workOrderHardwareLevel,
            lotID: this.workOrderLotID,
            originalWorkOrder: this.workOrderOriginalWorkOrderNumber,
            partID: this.workOrderPartID,
            planner: this.workOrderPlanner,
            serialNumber: this.workOrderSerialNumber,
            splitID: this.workOrderSplitID,
            status: this.workOrderStatus,
            subID: this.workOrderSubID,
            timestamp: this.workOrderTimestamp,
            workAuthorization: this.workOrderWorkAuthorizationNumber,
            wbsCode: this.workOrderWbsCode,
            wbsProject: this.workOrderWbsProject,
            workOrderAssignee: this.workOrderAssignee,
            workOrderNumber: this.workOrderNumber,
          };
          return dto;
    }
}