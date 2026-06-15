import {ColumnBinding} from '../../../../models/component-config/column-binding';

export enum SectionTitles {
    PRIORITY = 'Priority',
    ESTIMATED_DATES = 'Estimated Dates',
    PEOPLE = 'People',
    P_AND_P_INFO = 'P&P Info',
    PPO_INFO = 'PPO Info',
    WA_INFO = 'WA Info',
    KIT_DETAILS = 'Kit Details',
    STATUS = 'Status',
    COMMENTS = 'Comments',
}

export const sections = [
    {title: SectionTitles.PRIORITY, fields: [ColumnBinding.TECHNICIAN_PRIORITY, ColumnBinding.POLYMERICS_PRIORITY, ColumnBinding.INSPECTION_PRIORITY, ColumnBinding.PROGRAM_PRIORITY]},
    {title: SectionTitles.ESTIMATED_DATES, fields: [ColumnBinding.ESTIMATE_TO_COMPLETE, ColumnBinding.ESTIMATE_TO_TEST, ColumnBinding.ESTIMATE_RETURN_TO_ASSEMBLY]},
    {title: SectionTitles.PEOPLE, fields: [ColumnBinding.MANUFACTURING_ENGINEER, ColumnBinding.CURRENT_TECHNICIAN]},
    {title: SectionTitles.P_AND_P_INFO, fields: [ColumnBinding.PICK_AND_PLACE_PANDP, ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES, ColumnBinding.PICK_AND_PLACE_SIZE_AND_MAGAZINES, ColumnBinding.PICK_AND_PLACE_PICK_AND_PLACE_NOTES, ColumnBinding.PICK_AND_PLACE_TARGET_START_DATE]},
    {title: SectionTitles.WA_INFO, fields: [ColumnBinding.LINKED_WORK_ORDER, ColumnBinding.WORK_ORDER_EXISTS, ColumnBinding.WORK_AUTHORIZATION_NUMBER, ColumnBinding.QUANTITY_COMPLETE, ColumnBinding.QUANTITY, ColumnBinding.WORK_AUTHORIZATION_FLOW_ID, ColumnBinding.SUBSYSTEM, ColumnBinding.WORK_AUTHORIZATION_CUSTOMER, ColumnBinding.WORK_AUTHORIZATION_TASK_AUTHORIZATION, ColumnBinding.WORK_AUTHORIZATION_DUE_DATE, ColumnBinding.WORK_AUTHORIZATION_SUBMIT_DATE, ColumnBinding.WORK_AUTHORIZATION_DEPARTMENT_ID]},
    {title: SectionTitles.KIT_DETAILS, fields: [ColumnBinding.EEE_KIT, ColumnBinding.MECH_KIT, ColumnBinding.KIT_PART_DUE_DATE]},
    {title: SectionTitles.STATUS, fields: [ColumnBinding.EXPEDITE, ColumnBinding.STATUS, ColumnBinding.STATUS_COMMENTS, ColumnBinding.BALANCE, ColumnBinding.DATE_COMPLETE]},
    {title: SectionTitles.PPO_INFO, fields: [ColumnBinding.PRODUCTION_PLANNING_PRODUCTION_PLANNING, ColumnBinding.PRODUCTION_PLANNING_NOTES, ColumnBinding.PRODUCTION_PLANNING_ACTION_ITEMS]},
    {title: SectionTitles.COMMENTS, fields: [ColumnBinding.COMMENTS]},
];
