import { Status } from 'src/app/models/Status';
import { DataType } from '@grapecity/wijmo';
import { ColumnConfiguration } from 'src/app/models/component-config/column-configuration';
import { ColumnBinding } from '../../../models/component-config/column-binding';
import { statusDataMap } from 'src/app/models/Status';
import { kitValueArray } from 'src/app/models/kit.enum';
import { workOrderExistsStatusMap } from 'src/app/models/WorkOrderExists';
import { loadingPrioritiesMap } from "src/app/models/loading-priorities";

// export const statusMap = [Status.INPROCESS, Status.TEST, Status.ONHOLD, Status.COMPLETED, Status.WORKORDER, Status.KITAUDIT];

// TODO: Update these definitions to match the ColumnDefinition Interface. Convert this file to a JSON.
export const columns: ColumnConfiguration[] = [
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_PART_NUMBER, header: 'Part Number', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 140
  },
  {
    binding: ColumnBinding.WORK_ORDER_SERIAL_NUMBER, header: 'S/N #', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 120
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_REVISION, header: 'Revision', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 120
  },
  {
    binding: ColumnBinding.STATUS, header: 'Status', isReadOnly: 'EDITOR_OR_ADMIN', dataMap: statusDataMap,
    dataType: DataType.String, width: 140
  },
  {
    binding: ColumnBinding.STATUS_COMMENTS, header: 'Status Comments', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.String,
    width: 140
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_DESCRIPTION, header: 'Description', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 180
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_NUMBER, header: 'WA #', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 120
  },
  {
    binding: ColumnBinding.PROGRAM_PRIORITY, header: 'Program Priority', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.Number, width: 140
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_DEPARTMENT_ID, header: 'Dept.', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 120
  },
  { binding: ColumnBinding.SUBSYSTEM, header: 'Subsystem', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.String, width: 160 },
  { binding: ColumnBinding.EXPEDITE, header: 'Expedite', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Boolean, width: 140 },
  { binding: ColumnBinding.PICK_AND_PLACE_PANDP, header: 'P&P', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Boolean, width: 140 },
  //TODO: filter out default enum within the loading priorities data map
  {
    binding: ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES, header: 'Loading Priorities', isReadOnly: 'EDITOR_OR_ADMIN',
    dataMap: loadingPrioritiesMap, dataType: DataType.String,
    width: 140
  },
  {
    binding: ColumnBinding.PICK_AND_PLACE_SIZE_AND_MAGAZINES, header: 'Size & Mags', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.String, width: 120
  },
  {
    binding: ColumnBinding.PICK_AND_PLACE_PICK_AND_PLACE_NOTES, header: 'P&P Notes', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.String, width: 130
  },
  {
    binding: ColumnBinding.PICK_AND_PLACE_TARGET_START_DATE, header: 'Start Date', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.Date, format: 'd', width: 130
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_FLOW_ID, header: 'Flow', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 110
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_CUSTOMER, header: 'Customer', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 165
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_TASK_AUTHORIZATION, header: 'TA', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 125
  },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_DUE_DATE, header: 'Due Date on WA', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.Date, format: 'd', width: 130
  },
  {
    binding: ColumnBinding.KIT_PART_DUE_DATE, header: 'Kit Part Due Date', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Date,
    format: 'd', width: 130
  },
  {
    binding: ColumnBinding.ESTIMATE_TO_COMPLETE, header: 'ETC', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Date,
    format: 'd', width: 130
  },
  {
    binding: ColumnBinding.ESTIMATE_TO_TEST, header: 'ETT', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Date, format: 'd',
    width: 130
  },
  {
    binding: ColumnBinding.ESTIMATE_RETURN_TO_ASSEMBLY, header: 'ETA to Assembly', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.Date, format: 'd', width: 130
  },
  { binding: ColumnBinding.LINKED_WORK_ORDER, header: 'WO #', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.String, width: 170 },
  {
    binding: ColumnBinding.QUANTITY_COMPLETE, header: 'Qty. Complete', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Number,
    width: 100
  },
  {
    binding: ColumnBinding.QUANTITY, header: 'Qty.', cssClass: 'read-only', isReadOnly: true, dataType: DataType.Number,
    width: 100
  },
  { binding: ColumnBinding.BALANCE, header: 'Bal.', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Number, width: 100 },
  { binding: ColumnBinding.EEE_KIT, header: 'EEE Kit', isReadOnly: 'EDITOR_OR_ADMIN', dataMap: kitValueArray, dataType: DataType.String, width: 120 },
  { binding: ColumnBinding.MECH_KIT, header: 'Mech Kit', isReadOnly: 'EDITOR_OR_ADMIN', dataMap: kitValueArray, dataType: DataType.String, width: 120 },
  {
    binding: ColumnBinding.WORK_AUTHORIZATION_SUBMIT_DATE, header: 'WA Submit Date', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.Date, format: 'd', width: 130
  },
  {
    binding: ColumnBinding.TECHNICIAN_PRIORITY, header: 'Technician Priority', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.Number, width: 140
  },
  {
    binding: ColumnBinding.POLYMERICS_PRIORITY, header: 'Polymerics Priority', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.Number, width: 145
  },
  {
    binding: ColumnBinding.INSPECTION_PRIORITY, header: 'Inspection Priority', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.Number, width: 140
  },
  {
    binding: ColumnBinding.MANUFACTURING_ENGINEER, header: 'Mfg. Eng.', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.String,
    width: 180
  },
  {
    binding: ColumnBinding.CURRENT_TECHNICIAN, header: 'Tech.', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.String,
    width: 180
  },
  { binding: ColumnBinding.COMMENTS, header: 'Comments', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.String, width: 165 },
  {
    binding: ColumnBinding.DATE_COMPLETE, header: 'Date Complete', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.Date, format: 'd', width: 130
  },
  { binding: ColumnBinding.WORK_ORDER_EXISTS, header: 'WO Exists', isReadOnly: 'EDITOR_OR_ADMIN', dataMap: workOrderExistsStatusMap, dataType: DataType.String, width: 100, isRequired: false },
  { binding: ColumnBinding.PRODUCTION_PLANNING_PRODUCTION_PLANNING, header: 'PPO', isReadOnly: 'EDITOR_OR_ADMIN', dataType: DataType.Boolean, width: 140 },
  {
    binding: ColumnBinding.PRODUCTION_PLANNING_NOTES, header: 'PPO Notes', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.String, width: 130
  },
  {
    binding: ColumnBinding.PRODUCTION_PLANNING_ACTION_ITEMS, header: 'Action Items', isReadOnly: 'EDITOR_OR_ADMIN',
    dataType: DataType.String, width: 130
  },
  {
    binding: ColumnBinding.CURRENT_STEP, header: 'Current Step', isReadOnly: true, cssClass: 'read-only',
    dataType: DataType.String, width: 160
  },
  {
    binding: ColumnBinding.NEXT_STEPS, header: 'Next Steps', isReadOnly: true, cssClass: 'read-only', dataType: DataType.String,
    width: 300
  },
];

export const hiddenColumns: ColumnConfiguration[] = [
  { binding: ColumnBinding.ID, header: 'id', visible: false, isReadOnly: true, dataType: DataType.Number },
  { binding: ColumnBinding.PARENT_LINE_ITEM_ID, header: 'ParentLineItemId', visible: false, isReadOnly: true },
  { binding: ColumnBinding.PARENT_LINE_ITEM_VERSION, header: 'Parent Line Item Version', visible: false, isReadOnly: true },
  { binding: ColumnBinding.PARENT_LINE_ITEM_LINE_ITEM_NUMBER, header: 'Line Item Number', visible: false, isReadOnly: true },
  { binding: ColumnBinding.PARENT_LINE_ITEM_QUANTITY, header: 'Order Quantity', visible: false, isReadOnly: true }
]

hiddenColumns.forEach(hiddenColumn => columns.push(hiddenColumn));

// This was implemented for those fields that need to be resized for the column configuration
// but are not of type number or boolean.
export const colsToResize = [
  { width: 25, binding: ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES },
  // { width: 100, binding: ColumnBinding.WORK_ORDER_SERIAL_NUMBER },
  { width: 25, binding: ColumnBinding.STATUS },
  { width: 35, binding: ColumnBinding.EEE_KIT },
  { width: 35, binding: ColumnBinding.MECH_KIT },
  { width: 25, binding: ColumnBinding.PROGRAM_PRIORITY },
  { width: 35, binding: ColumnBinding.WORK_AUTHORIZATION_FLOW_ID },
  { width: 35, binding: ColumnBinding.WORK_ORDER_EXISTS }
]
