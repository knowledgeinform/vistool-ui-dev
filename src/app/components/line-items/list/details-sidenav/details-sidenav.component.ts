import { Component, Input, OnInit } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { ListService } from '../../../../services/list.service';
import * as _ from 'lodash';
import { columns } from '../columns';
import * as wjCore from '@grapecity/wijmo';
import * as wjcGrid from '@grapecity/wijmo.grid';
import Utils from 'src/app/models/utils/utils';
import { sections, SectionTitles } from './sections';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ColumnConfiguration } from 'src/app/models/component-config/column-configuration';
import { ColumnBinding } from '../../../../models/component-config/column-binding';
import { ColumnTooltips } from 'src/app/models/component-config/column-tooltips';
import { Step } from 'src/app/models/Step';
import { VeWo } from 'src/app/models/VeWo';
import { ListUtils } from '../list-utils';
import { UserService } from '../../../../services/user.service';
import { filter } from 'rxjs';
import { VistoolUserRoleName } from '../../../../models/vistooluser/VisToolUserRole';

@Component({
  selector: 'app-details-sidenav',
  templateUrl: './details-sidenav.component.html',
  styleUrls: ['./details-sidenav.component.css'],
})

export class DetailsSidenavComponent implements OnInit {
  _ = _; // Used so that the html template has access to lodash
  dataTypes = wjCore.DataType;
  columnBindings = ColumnBinding;
  tooltips = ColumnTooltips;
  row: number = null;
  sectionBindings = null;
  autocompleteOptions: string[] = [];
  filteredAutocompleteOptions: string[] = [];
  autocompleteHeight: string;
  cachedNextSteps: string[];
  showCompletedSteps: boolean = false;

  @Input() sidenav: MatSidenav;
  @Input() flex: wjcGrid.FlexGrid;
  currentUserRole: VistoolUserRoleName;
  editableFields: string[] = [];

  sidenavFormGroup: UntypedFormGroup;
  nonFormFields = {
    title: '',
    subtitle: '',
    currentStep: '',
    nextSteps: [],
  };

  constructor(private lineItemService: ListService,
    private userService: UserService) {
    if (!_.isNil(this.userService.getCurrentUser())) {
      this.userService.getCurrentUser()
        .pipe(
          filter(user => !_.isNil(user) && !_.isNil(user.vistoolUserRole))
        )
        .subscribe(currentUser => {
          this.currentUserRole = currentUser.vistoolUserRole;
          this.updateFieldBindings();
        });

      this.userService.getEditableFields().subscribe(editableFields => {
        this.editableFields = editableFields;
        this.updateFieldBindings();
      });
    }
  }

  ngOnInit(): void {
    this.sectionBindings = _.cloneDeep(sections);
    _.each(this.sectionBindings, (section) => {
      section.fields = _.map(section.fields, (field) => {
        let filteredColumns = _.filter(columns, (column) => {
          return column.binding === field;
        });
        return filteredColumns[0]; // Should only be one
      });
    });

    this.updateFieldBindings();

    // this.lineItemService.getWorkOrderNumbers().subscribe((workOrders) => {
    //   this.autocompleteOptions = _.cloneDeep(workOrders);
    //   this.filteredAutocompleteOptions = _.cloneDeep(workOrders)
    // });
  }

  private updateFieldBindings(): void {
    if (_.isNil(this.sectionBindings)) {
      return;
    }

    _.each(this.sectionBindings, (section) => {
      section.fields = ListUtils.setColumnsToUse(section.fields, this.editableFields);
    });

    let outerFormGroupKVPairs = _.map(this.sectionBindings, (section) => {
      let innerFormGroupKVPairs = _.map(section.fields, (field) => {
        let fc = new UntypedFormControl('', { updateOn: 'change' });
        if (!field.isReadOnly) {
          fc.valueChanges.subscribe((value) => {
            this.valueChanged(field, value);
          });
        }
        return [field.binding, fc];

      });
      return [section.title, new UntypedFormGroup(_.fromPairs(innerFormGroupKVPairs))];
    });

    this.sidenavFormGroup = new UntypedFormGroup(_.fromPairs(outerFormGroupKVPairs));
  }

  public open(row: number): void {
    // If the rows match, the user clicked the row that is already open
    if (row == this.row && this.sidenav.opened) {
      this.close();

    } else {
      this.sidenav.open();
      this.row = row;
      this.updateSidenavFields();
    }
  }

  public formatStep(step: Step) {
    return `${step.formattedString}`;
  }

  public updateSidenavFields(overrideFields?: object): void {
    if (!_.isNil(this.flex) && !_.isNil(this.flex.collectionView) && !_.isNil(this.row)) {
      let workItem = _.cloneDeep(this.flex.collectionView.items[this.row]);

      // Provide the option to override specific fields in the workItem
      if (!_.isNil(overrideFields)) {
        _.each(Object.entries(overrideFields), ([binding, value]) => {
          workItem[binding] = value;
        });
      }

      Utils.convertStringDateObjToStrings(workItem);
      if (!_.isNil(workItem)) {
        // Build out a dictionary with the workItem values corresponding to
        // the structure of the formGroup
        let patchedValue = {}
        _.each(this.sectionBindings, (section) => {
          patchedValue[section.title] = {};

          _.each(section.fields, (field) => {
            let binding = field.binding;
            let value = _.get(workItem, binding);
            patchedValue[section.title][binding] = value;
          });

        });

        this.sidenavFormGroup.patchValue(patchedValue, { emitEvent: false });

        let title = workItem.workAuthorizationPartNumber;
        let serialNum = workItem.workOrderSerialNumber;
        let revision = workItem.workAuthorizationRevision;
        let flow = workItem.workAuthorizationFlowId;
        if (!_.isNil(flow) && !_.isEmpty(flow)) {
          if (!_.isNil(revision) && !_.isEmpty(revision)) {
            title += ` Rev ${revision}`;
          }
        }
        if (!_.isNil(serialNum) && !_.isEmpty(serialNum)) {
          title += ` (${serialNum})`;
        }

        this.nonFormFields.title = title
        this.nonFormFields.subtitle = workItem.workAuthorizationDescription;

        let currentStep = workItem.currentStep;
        if (!_.isNil(currentStep)) {
          this.nonFormFields.currentStep = currentStep;
        } else {
          this.nonFormFields.currentStep = 'N/A';
        }

        let nextSteps;
        if (!_.isNil(workItem.nextSteps)) {
          nextSteps = workItem.nextSteps.split(/[,]/);
          // apply filter logic to next steps
          this.filterNextSteps(nextSteps);
        } else {
          this.nonFormFields.nextSteps = ['N/A']
        }
        this.cachedNextSteps = nextSteps;

        // Manually trigger this event so that the autocomplete options remain up to date
        this.updateLinkedWorkOrderAutocomplete(workItem.linkedWorkOrder);
      }

    }
  }

  public updateLinkedWorkOrderAutocomplete(value: string): void {
    if (_.isNil(value)) {
      this.filteredAutocompleteOptions = _.clone(this.autocompleteOptions);
    } else {
      this.filteredAutocompleteOptions = _.filter(this.autocompleteOptions, (option) => {
        return option.toLowerCase().includes(value.toLowerCase());
      });
    }

    if (this.filteredAutocompleteOptions.length < 4) {
      this.autocompleteHeight = `${this.filteredAutocompleteOptions.length * 50}px`;
    } else {
      this.autocompleteHeight = '200px';
    }
  }

  public valueChanged(field: ColumnConfiguration, value: any): void {
      if (field.binding == ColumnBinding.LINKED_WORK_ORDER) {
        this.updateLinkedWorkOrderAutocomplete(value);
      } else {
        if (field.dataType == wjCore.DataType.Date) {
          value = new Date(value).toLocaleDateString();
        }
        this.setGridData(field.binding, value);
      }
  }

  public onBlur(event, isSetGridData: boolean, fieldBinding): void {
    if (fieldBinding === ColumnBinding.LINKED_WORK_ORDER) {
      let v = _.clone(this.sidenavFormGroup.value[SectionTitles.WA_INFO][ColumnBinding.LINKED_WORK_ORDER]);
      if (isSetGridData) {
        this.setGridData(ColumnBinding.LINKED_WORK_ORDER, v);
      } else {
        if (_.isEmpty(v)) {
          this.flex.cells.setCellData(this.row, ColumnBinding.LINKED_WORK_ORDER, v, true, true);
          _.assign(this.flex.collectionView.items[this.row], new VeWo());
          this.flex.collectionView.items[this.row].currentStep = null;
          this.flex.collectionView.items[this.row].nextSteps = null;
          this.flex.startEditing(false, this.row, ColumnBinding.LINKED_WORK_ORDER, false);
          this.flex.finishEditing();
        }
      }
    }
  }

  public setGridData(binding: string, value: any) {
    this.flex.cells.setCellData(this.row, binding, value, true, true, true);

    // Mimic a user editing the field so that all validation/logic in list.component is triggered
    this.flex.startEditing(false, this.row, binding, false);
    this.flex.finishEditing();
  }

  public toggleShowCompletedItems(checked: boolean) {
    this.showCompletedSteps = checked;
    if (!_.isNil(this.cachedNextSteps)) {
      // apply display filter logic to the cached next steps
      this.filterNextSteps(this.cachedNextSteps);
    }
  }

  private filterNextSteps(nextSteps: String[]) {
    if (!_.isEmpty(nextSteps)) {
      if (this.showCompletedSteps) {
        this.nonFormFields.nextSteps = nextSteps;
      } else {
        this.nonFormFields.nextSteps = _.filter(nextSteps, (step) => !step.trim().startsWith('C '));
      }
    }
    // if next steps are not present or filtered list is empty, no incomplete steps remain
    if (_.isEmpty(nextSteps) || _.isEmpty(this.nonFormFields.nextSteps)) {
      this.nonFormFields.nextSteps = ['No incomplete steps remaining'];
    }
  }

  public close(): void {
    this.sidenav.close();
    // clear values
    this.row = null;
    this.showCompletedSteps = false;
  }

}