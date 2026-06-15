export interface ColumnLayoutDTO {
    readonly id: number;
    userId: string;
    name: string;
    columnLayoutJson: string | Object;
    visible: boolean;
    readonly date_created: Date;
}
