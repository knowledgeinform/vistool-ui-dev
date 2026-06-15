import { DataType } from '@grapecity/wijmo';
import {ColumnBinding} from './column-binding';
export interface ColumnConfiguration {
    header: string;
    binding: ColumnBinding;
    width?: string | number;
    isReadOnly?: boolean | string;
    format?: string;
    allowSorting?: boolean;
    currentSort?: string;
    dataMap?: unknown;
    dataType?: DataType;
    cssClass?: string;
    isRequired?: boolean;
    isSelected?: boolean;
    maxLength?: number;
    multiLine?: boolean;
    visible?: boolean;
    inputType?: string;
    wordWrap?: boolean;
    editor?: any;
}
