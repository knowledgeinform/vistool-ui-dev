import * as _ from "lodash";
import { ColumnLayoutDTO } from "./ColumnLayoutDTO";
import { Local } from "./local";
import { ColumnConfiguration } from "./component-config/column-configuration";
import { ListUtils } from "../components/line-items/list/list-utils";
import { columns } from "../components/line-items/list/columns";

export class ColumnLayout extends Local<ColumnLayoutDTO, ColumnLayout> {
    readonly id: number;
    userId: string;
    name: string;
    columnLayoutJson: string | Object;
    visible: boolean;
    columnConfigurations: ColumnConfiguration[];
    readonly date_created: Date;

    constructor() {
        super();
    }
    public loadFromDTO(dto: ColumnLayoutDTO): this {
       if(!dto) return this;

       _.merge(this, dto);

       this.columnConfigurations = ListUtils.changeIsReadOnlyToColConfigValue(columns, JSON.parse(dto.columnLayoutJson as string)['columns']);
        // any additional logic
       return this;
    }
    public asDTO(): ColumnLayoutDTO {
       const dto: Required<ColumnLayoutDTO>  = {
           id: this.id,
           userId: this.userId,
           name: this.name,
           columnLayoutJson: this.columnLayoutJson,
           visible: this.visible,
           date_created: this.date_created
       }
       return dto;
    }

}
