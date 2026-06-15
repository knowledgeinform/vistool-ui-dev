import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import * as _ from 'lodash';
import { HydratedWorkItem } from 'src/app/models/HydratedWorkItem';
import { WorkItem } from 'src/app/models/WorkItem';
import { WorkItemConflict } from 'src/app/models/WorkItemConflict';
import { WorkItemSaveRequest } from 'src/app/models/WorkItemSaveRequest';
import { workItemKeys } from 'src/app/models/WorkItem';
import { getChangedPaths } from 'src/app/models/utils/work-item-diff';

type ResolutionChoice = 'latest' | 'mine' | 'manual';

interface ConflictFieldViewModel {
  path: string;
  label: string;
  group: string;
  latestValue: any;
  mineValue: any;
  resolution: ResolutionChoice | null;
  manualValue: string;
  supportsManual: boolean;
}

interface ConflictRowViewModel {
  workItemId: number;
  partNumber: string;
  expanded: boolean;
  latestHydratedWorkItem: HydratedWorkItem;
  originalWorkItem: WorkItem;
  currentWorkItem: WorkItem;
  nonConflictingChangedPaths: string[];
  fields: ConflictFieldViewModel[];
}

@Component({
  selector: 'app-conflict-resolution-dialog',
  templateUrl: './conflict-resolution-dialog.component.html',
  styleUrls: ['./conflict-resolution-dialog.component.css']
})
export class ConflictResolutionDialogComponent {
  rows: ConflictRowViewModel[] = [];

  private readonly FIELD_LABELS: {[key: string]: string} = {
    statusComments: 'Status Comments',
    currentTechnician: 'Tech.',
    manufacturingEngineer: 'Mfg. Eng.',
    comments: 'Comments',
    subsystem: 'Subsystem',
    linkedWorkOrder: 'WO #',
    status: 'Status',
    programPriority: 'Program Priority',
    technicianPriority: 'Technician Priority',
    polymericsPriority: 'Polymerics Priority',
    inspectionPriority: 'Inspection Priority',
    quantityComplete: 'Qty. Complete',
    balance: 'Bal.',
    expedite: 'Expedite',
    eeeKit: 'EEE Kit',
    mechKit: 'Mech Kit',
    dateComplete: 'Date Complete',
    kitPartDueDate: 'Kit Part Due Date',
    estimateToComplete: 'ETC',
    estimateToTest: 'ETT',
    estimateReturnToAssembly: 'ETA to Assembly',
    workOrderExists: 'WO Exists',
    'pickAndPlace.pickAndPlaceBool': 'P&P',
    'pickAndPlace.loadingPriorities': 'Loading Priorities',
    'pickAndPlace.sizeAndMagazines': 'Size & Mags',
    'pickAndPlace.pickAndPlaceNotes': 'P&P Notes',
    'pickAndPlace.targetStartDate': 'Start Date',
    'productionPlanning.productionPlanning': 'PPO',
    'productionPlanning.productionPlanningNotes': 'PPO Notes',
    'productionPlanning.actionItems': 'Action Items'
  };

  constructor(
    public dialogRef: MatDialogRef<ConflictResolutionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { conflicts: WorkItemConflict[], saveRequests: WorkItemSaveRequest[] }
  ) {
    this.rows = data.conflicts
      .map(conflict => this.createRowViewModel(conflict))
      .filter((row): row is ConflictRowViewModel => !_.isNil(row));
  }

  public groupFields(row: ConflictRowViewModel): {[key: string]: ConflictFieldViewModel[]} {
    return _.groupBy(row.fields, 'group');
  }

  public groupNames(row: ConflictRowViewModel): string[] {
    return Object.keys(this.groupFields(row));
  }

  public getResolvedCount(row: ConflictRowViewModel): number {
    return row.fields.filter(field => !_.isNil(field.resolution)).length;
  }

  public isRowResolved(row: ConflictRowViewModel): boolean {
    return row.fields.every(field => !_.isNil(field.resolution));
  }

  public getTotalResolvedCount(): number {
    return this.rows.reduce((total, row) => total + this.getResolvedCount(row), 0);
  }

  public getTotalConflictCount(): number {
    return this.rows.reduce((total, row) => total + row.fields.length, 0);
  }

  public canSave(): boolean {
    return this.rows.length > 0 && this.rows.every(row => this.isRowResolved(row));
  }

  public onResolutionChange(row: ConflictRowViewModel, field: ConflictFieldViewModel): void {
    if (field.resolution !== 'manual') {
      field.manualValue = '';
      return;
    }

    row.expanded = true;
    setTimeout(() => {
      const element = document.getElementById(this.getManualFieldId(row, field));
      if (!_.isNil(element)) {
        element.focus();
      }
    });
  }

  public displayValue(value: any): string {
    if (_.isNil(value) || value === '') {
      return '(blank)';
    }
    if (_.isDate(value)) {
      return value.toLocaleDateString();
    }
    if (_.isBoolean(value)) {
      return value ? 'Yes' : 'No';
    }
    return `${value}`;
  }

  public onCancel(): void {
    this.dialogRef.close(null);
  }

  public onSaveResolvedConflicts(): void {
    const resolvedRequests = this.rows.map(row => {
      const resolvedWorkItem = this.pickWorkItem(row.latestHydratedWorkItem);

      row.nonConflictingChangedPaths.forEach(path => {
        _.set(resolvedWorkItem, path, _.cloneDeep(_.get(row.currentWorkItem, path)));
      });

      row.fields.forEach(field => {
        if (field.resolution === 'latest') {
          _.set(resolvedWorkItem, field.path, _.cloneDeep(_.get(row.latestHydratedWorkItem, field.path)));
        } else if (field.resolution === 'mine') {
          _.set(resolvedWorkItem, field.path, _.cloneDeep(_.get(row.currentWorkItem, field.path)));
        } else {
          _.set(resolvedWorkItem, field.path, field.manualValue);
        }
      });

      return {
        workItem: resolvedWorkItem,
        originalWorkItem: this.pickWorkItem(row.latestHydratedWorkItem)
      } as WorkItemSaveRequest;
    });

    this.dialogRef.close(resolvedRequests);
  }

  private createRowViewModel(conflict: WorkItemConflict): ConflictRowViewModel | null {
    const saveRequest = this.data.saveRequests.find(request => request.workItem.id === conflict.workItemId);
    if (_.isNil(saveRequest)) {
      return null;
    }

    const allChangedPaths = getChangedPaths(saveRequest.originalWorkItem, saveRequest.workItem);
    const nonConflictingChangedPaths = allChangedPaths.filter(path => !conflict.conflictingFields.includes(path));

    return {
      workItemId: conflict.workItemId,
      partNumber: (!_.isNil(conflict.latestHydratedWorkItem) && !_.isNil(conflict.latestHydratedWorkItem.workAuthorizationPartNumber))
        ? conflict.latestHydratedWorkItem.workAuthorizationPartNumber
        : `${conflict.workItemId}`,
      expanded: true,
      latestHydratedWorkItem: _.cloneDeep(conflict.latestHydratedWorkItem),
      originalWorkItem: _.cloneDeep(saveRequest.originalWorkItem),
      currentWorkItem: _.cloneDeep(saveRequest.workItem),
      nonConflictingChangedPaths,
      fields: conflict.conflictingFields.map(path => ({
        path,
        label: this.FIELD_LABELS[path] || path,
        group: this.getGroupLabel(path),
        latestValue: _.get(conflict.latestHydratedWorkItem, path),
        mineValue: _.get(saveRequest.workItem, path),
        resolution: null,
        manualValue: '',
        supportsManual: _.isString(_.get(saveRequest.workItem, path)) || _.isString(_.get(conflict.latestHydratedWorkItem, path))
      }))
    };
  }

  private getGroupLabel(path: string): string {
    if (path.startsWith('pickAndPlace.')) return 'Pick & Place';
    if (path.startsWith('productionPlanning.')) return 'Production Planning';
    if (path.startsWith('status')) return 'Status';
    return 'General';
  }
  private pickWorkItem(workItem: any): WorkItem {
    return _.cloneDeep(_.pick(workItem, workItemKeys)) as WorkItem;
  }

  public getManualFieldId(row: ConflictRowViewModel, field: ConflictFieldViewModel): string {
    const sanitizedPath = field.path.replace(/[^a-zA-Z0-9]/g, '-');
    return `manual-field-${row.workItemId}-${sanitizedPath}`;
  }
}
