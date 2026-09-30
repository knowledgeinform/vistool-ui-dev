import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatDialog, MatDialogConfig} from "@angular/material/dialog";
import {CollectionView, DataType, Tooltip} from '@grapecity/wijmo';
import * as wjcGrid from '@grapecity/wijmo.grid';
import * as wjcGridFilter from '@grapecity/wijmo.grid.filter';
import * as wjcInput from '@grapecity/wijmo.input';
import * as _ from 'lodash';
import {filter, Subscription} from 'rxjs';
import {ColumnTooltips} from 'src/app/models/component-config/column-tooltips';
import {HydratedWorkItem} from 'src/app/models/HydratedWorkItem';
import {kitValueArray} from 'src/app/models/kit.enum';
import {Status, statusDataMap} from 'src/app/models/Status';
import {workOrderExistsStatusMap} from 'src/app/models/WorkOrderExists';
import {ColumnLayoutInternalService} from 'src/app/services/column-layout-internal.service';
import {ListInternalService} from 'src/app/services/list-internal.service';
import {MessageService} from 'src/app/services/message.service';
import {UserService} from 'src/app/services/user.service';
import {ApplicationConstants} from '../../../models/application-constants';
import {ColumnBinding} from '../../../models/component-config/column-binding';
import {loadingPrioritiesMap} from "../../../models/loading-priorities";
import { VistoolUserRoleName, VistoolUserRoleNames } from '../../../models/vistooluser/VisToolUserRole';
import {ListService} from '../../../services/list.service';
import {ColumnLayoutPickerComponent} from './column-layout/column-layout-picker/column-layout-picker.component';
import {ColumnPickerComponent} from './column-picker/column-picker.component';
import {colsToResize, columns} from './columns';
import {DetailsSidenavComponent} from './details-sidenav/details-sidenav.component';
import {ExportDialogComponent} from "./export-dialog/export-dialog.component";
import {FilterMenuOptions} from './filter-menu-options';
import {ListUtils} from './list-utils';
import {QuantityChangeDialogComponent} from './quantity-change-dialog/quantity-change-dialog.component';
import {SplitDialogComponent} from './split-dialog/split-dialog.component';
import {WebsocketService} from "../../../services/websocket.service";
import {ConcurrentEditingMessage} from "../../../models/concurrent-editing/ConcurrentEditingMessage";
import {VisToolUser} from "../../../models/vistooluser/VistoolUser";
import {ConcurrentEditingTopics} from "../../../models/concurrent-editing/ConcurrentEditingTopics";
import Utils from 'src/app/models/utils/utils';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css'],
})

export class ListComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];
  title = 'Line Items';
  isLoading = true;
  data: CollectionView<HydratedWorkItem>;
  showSplit = false;
  showChangeResolver = false;
  menuItemsForFilter = Object.values(FilterMenuOptions);
  activeFilter: string;
  autocompleteOptions: string[] = [];
  columnsToUse;
  visToolRoleNames = VistoolUserRoleNames;
  currentUser: VisToolUser = null;
  currentUserRole: VistoolUserRoleName = VistoolUserRoleNames.VIEWER;
  editableFields: string[] = [];
  currentUserCanSave = false;
  sidenavOpened: boolean;
  columnsVisible: boolean;
  numUsersVisible = 2;
  headerTooltip = new Tooltip({
    showDelay: 1000,
    cssClass: 'header-tooltip',
  });
  bodyCellTooltip = new Tooltip({
    showDelay: 300,
    cssClass: 'header-tooltip',
    showAtMouse: true,
    gap: 2,
  });
  private inEditingModeInterval; // editing mode interval id, used until user stops editing (otherwise, continuously broadcast that this user is editing
  private activeBodyTooltipCell: HTMLElement = null;

  columnBindingEnumReverseMapping = new Map<string, ColumnBinding>();
  private currentSelectedBinding;


  @ViewChild('flex', {static: true}) flex: wjcGrid.FlexGrid;
  @ViewChild('filter', {static: true}) filter: wjcGridFilter.FlexGridFilter;
  @ViewChild(ColumnPickerComponent) columnPicker: ColumnPickerComponent;
  @ViewChild('workOrderAutoComplete', {static: true}) workOrderAutoComplete: wjcInput.AutoComplete;
  @ViewChild('detailsSidenav', {static: true}) detailsSidenav: DetailsSidenavComponent;
  @ViewChild(ColumnLayoutPickerComponent) columnLayoutPicker: ColumnLayoutPickerComponent;


  constructor(private lineItemService: ListService,
              private messageService: MessageService,
              private userService: UserService,
              private dialog: MatDialog,
              private listInternalService: ListInternalService,
              private columnLayoutService: ColumnLayoutInternalService,
              private websocketService: WebsocketService
  ) {

    if (!_.isNil(this.userService.getCurrentUser())) {
      this.userService.getCurrentUser()
        .pipe(
          filter(user => !_.isNil(user) && !_.isNil(user.vistoolUserRole))
        )
        .subscribe(currentUser => {
            this.currentUser = currentUser;
            this.currentUserRole = this.currentUser.vistoolUserRole;

            this.userService.getEditableFields().subscribe(editableFields => {
                this.editableFields = editableFields;
                this.currentUserCanSave = editableFields.length > 0;
                this.columnsToUse = ListUtils.setColumnsToUse(columns, editableFields);
            });

            this.websocketService.connect();

            // init websocket connections
            this.setUpTopicSubscriptions();
          }
        );
    }

    // reverse mapping for column binding (needed to figure out which row/col is being currently edited for CE)
    Object.keys(ColumnBinding).forEach((columnBinding: ColumnBinding) => {
      const enumValue: string = ColumnBinding[columnBinding as any];
      this.columnBindingEnumReverseMapping.set(enumValue, columnBinding);
    });
  }

  ngOnInit(): void {
    let collectionViewSub = this.listInternalService.getPopulatedCollectionView().subscribe((workItemCollectionView) => {
      this.data = workItemCollectionView;

      if (_.isNil(this.columnsToUse)) {
        this.columnsToUse = ListUtils.setColumnsToUse(columns, this.editableFields);
      }

      this.restoreColumnState();
      // Angular bug causes certain functionality not to work in initialization, but adding a wait with 0 seconds is a
      // workaround. More information can be found here:
      // https://github.com/angular/angular/issues/22556
      setTimeout(() => {
        this.setInitialFilter();
        this.isLoading = false;
      }, 0);

      this.columnPicker.initializeColumnPicker();
      this.columnLayoutPicker.initializeColumnLayoutPicker();

      if (!_.isNil(this.flex.getColumn(ColumnBinding.LINKED_WORK_ORDER))) {
        this.flex.getColumn(ColumnBinding.LINKED_WORK_ORDER).editor = this.workOrderAutoComplete;
        this.workOrderAutoComplete.virtualizationThreshold = 100;
      }
    });

    let workOrderNumbersSub = this.lineItemService.getWorkOrderNumbers().subscribe((workOrders) => {
      this.autocompleteOptions = workOrders;
      this.detailsSidenav.autocompleteOptions = _.cloneDeep(workOrders);
      this.detailsSidenav.filteredAutocompleteOptions = _.cloneDeep(workOrders);
    });

    this.subscriptions.push(...[collectionViewSub, workOrderNumbersSub]);
  }

  setUpTopicSubscriptions() {
    let workOrderSavedSub = this.websocketService.subscribeToTopic(ConcurrentEditingTopics.WORK_ORDER_SAVED)
      .subscribe((message) => {
        this._handleSavedWorkOrderMessage(JSON.parse(message.body));
      });

    let concurrentEditingStartedSub = this.websocketService.subscribeToTopic(ConcurrentEditingTopics.CONCURRENT_EDIT_START)
      .subscribe((message) => {
        let concurrentEditingMessage: ConcurrentEditingMessage = JSON.parse(message.body);
        concurrentEditingMessage.workItemId = Number(concurrentEditingMessage.workItemId.toString().replace(/,/g, ''));

        this._handleEditStartedMessage(concurrentEditingMessage);
      });

    let concurrentEditingEndedSub = this.websocketService.subscribeToTopic(ConcurrentEditingTopics.CONCURRENT_EDIT_END)
      .subscribe((message) => {
        const concurrentEditingMessage: ConcurrentEditingMessage = JSON.parse(message.body);
        concurrentEditingMessage.workItemId = Number(concurrentEditingMessage.workItemId.toString().replace(/,/g, ''));
        // added code to attempt to filter out messages that hide a return value. This code may not be necessary, but it doesn't
        // seem to be hurting anything.
        concurrentEditingMessage.value = concurrentEditingMessage.value.toString().replace(/\r/g, '');
        concurrentEditingMessage.value = concurrentEditingMessage.value.toString().replace(/\n/g, '');
        this._handleEditEndedMessage(concurrentEditingMessage);
      });

    this.subscriptions.push(...[workOrderSavedSub, concurrentEditingStartedSub, concurrentEditingEndedSub]);
  }

  public setInitialFilter() {
    // Collection that has the count of changed entries.
    // Collection format {false: quantity, true: quantity}
    let changedEntries = _.countBy(this.data.items, (item) => (_.isNil(item['status']) ? 'null' : item['status'].toLowerCase()) === Status.CHANGED.toLowerCase());

    // Checks if there are any changedEntries to set the filter
    if ((this.currentUserRole === VistoolUserRoleNames.ADMIN || this.currentUserRole === VistoolUserRoleNames.EDITOR) && !_.isNil(changedEntries['true'])) {
      this.toggleFilter(FilterMenuOptions.CHANGED);
    } else {
      this.toggleFilter(FilterMenuOptions.OPEN);
    }
  }

  public addCallbacksToTableEvents(): void {
    // Bind 'this' so we don't have to use arrow functions to access 'this' in
    // the callbacks below
    this.flex.hostElement.addEventListener('click', _.bind(this.clickEventCallback, this));
    this.flex.hostElement.addEventListener('mouseover', _.bind(this.mouseOverEventCallback, this));
    this.flex.hostElement.addEventListener('mouseout', _.bind(this.mouseOutEventCallback, this));
    this.flex.updatedLayout.addHandler(_.bind(this.updatedLayoutCallback, this));
    this.flex.formatItem.addHandler(_.bind(this.formatItemCallback, this));
    this.flex.formatItem.addHandler(_.bind(this.formatVerticalHeaderCells, this));
    this.flex.cellEditEnded.addHandler(_.bind(this.cellEditEndedCallback, this));
    this.flex.cellEditEnding.addHandler(_.bind(this.cellEditEndingCallback, this));
    this.flex.beginningEdit.addHandler(_.bind(this.beginningCellSelectCallback, this));
    this.filter.filterChanging.addHandler(_.bind(this.restoreColumnPropertiesCallback, this));
  }

  public gridInitialization(): void {
    this.flex.autoSizeRows();
    this.flex.allowResizing = wjcGrid.AllowResizing.Both;
    this.flex.rowHeaders.columns.maxSize = 15;
    this.flex.columnHeaders.rows.defaultSize = 125;
    this.addCallbacksToTableEvents();
  }

  public clickEventCallback(event) {
    let hitTest = this.flex.hitTest(event.pageX, event.pageY);
    let row = hitTest.row;

    if (hitTest.panel === this.flex.rowHeaders) {
      this.detailsSidenav.open(row);
    }

    if (row >= 0) {
      const quantityColumn = this.flex.cells.getCellData(row, ColumnBinding.QUANTITY, false);
      // For split button to show
      this.showSplit = quantityColumn > 1;

      if (quantityColumn === 1) {
        this.showChangeResolver = false;
        return;
      }

      // For delta button to show
      const currentItemStatus = this.flex.cells.getCellData(row, ColumnBinding.STATUS, false);
      if ((!_.isNil(currentItemStatus)) && (currentItemStatus.toLowerCase() === Status.CHANGED.toLowerCase())) {
        const currentItem = this.flex.selectedRows[0].collectionView.currentItem;
        const associatedItemsByParentId = ListUtils.getAssociatedItemsByParentID(this.flex.collectionView, currentItem)
        const quantityDelta = ListUtils.getQtyDelta(associatedItemsByParentId);
        this.showChangeResolver = (associatedItemsByParentId.length > 0 && quantityDelta < 0) ? true : false;

      }
    }
  }

  public updatedLayoutCallback(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs) {
    this.clearBodyCellTooltip();
    this.detailsSidenav.updateSidenavFields();
    this.columnsVisible = this.flex.columns.visibleLength > 0;
  }

  public mouseOverEventCallback(event: MouseEvent): void {
    const hoveredCell = this.getHoveredBodyCell(event.target as HTMLElement);

    if (_.isNil(hoveredCell)) {
      this.clearBodyCellTooltip();
      return;
    }

    if (this.activeBodyTooltipCell === hoveredCell) {
      return;
    }

    this.clearBodyCellTooltip();

    const fullText = hoveredCell.textContent?.trim();
    if (_.isEmpty(fullText) || !this.isCellTextTruncated(hoveredCell)) {
      return;
    }

    this.bodyCellTooltip.setTooltip(hoveredCell, fullText);
    this.activeBodyTooltipCell = hoveredCell;
  }

  public mouseOutEventCallback(event: MouseEvent): void {
    if (_.isNil(this.activeBodyTooltipCell)) {
      return;
    }

    const relatedTarget = event.relatedTarget as HTMLElement | null;
    // Check if mouse is leaving the grid entirely or moving to a related element
    if (!_.isNil(relatedTarget) && this.activeBodyTooltipCell.contains(relatedTarget)) {
      return;
    }

    // Clear tooltip if mouse moved outside the active cell or grid
    const hoveredCell = this.getHoveredBodyCell(event.target as HTMLElement);
    if (this.activeBodyTooltipCell === hoveredCell) {
      this.clearBodyCellTooltip();
    }
  }

  public formatItemCallback(s: wjcGrid.FlexGrid, e: wjcGrid.FormatItemEventArgs) {
    ListUtils.triggerFunctionIfColumnChange(s, e, [ColumnBinding.STATUS], ListUtils.formatStatusCallback);
    ListUtils.triggerFunctionIfColumnChange(s, e, [ColumnBinding.CURRENT_STEP, ColumnBinding.NEXT_STEPS], ListUtils.formatSteps);

    // Since this formatting affects the entire row, we will intentionally
    // not use triggerFunctionIfColumnChange so that this runs even when
    // the expedite column isn't shown on screen
    ListUtils.formatExpediteCallback(s, e);

    if (e.panel == s.columnHeaders) {
      let binding = e.getColumn().binding;
      this.headerTooltip.setTooltip(e.cell, ColumnTooltips[binding]);
    }
  }

  formatVerticalHeaderCells(s: wjcGrid.FlexGrid, e: wjcGrid.FormatItemEventArgs) {
    if (e.panel === s.columnHeaders) {
      this.headerFormatItemCallback(e.panel, e.row, e.col, e.cell);
    }
  }

  // This method is used to change the orientation of any column header included in the colsToResize constant and any column that is a boolean or a number.
  // This was implemented to resolve VIS-755. Which was a request made by the stakeholders.
  public headerFormatItemCallback(panel: wjcGrid.GridPanel, row: number, col: number, cell: HTMLElement) {
    if (panel.cellType === wjcGrid.CellType.ColumnHeader) {
      let currentHtml = cell.innerHTML;
      switch (panel.columns[col].dataType) {
        case DataType.Boolean:
        case DataType.Number:
          cell.innerHTML = `<span class="vertical">${currentHtml}</span>`;
          cell.style.textAlign = 'left';
          cell.childNodes[0].childNodes[0]['style'].paddingTop   = '10px';
          break;
        default:
          _.forEach(colsToResize, (columnBinding) => {
            if (panel.columns[col].binding === columnBinding?.binding) {
              cell.innerHTML = `<span class="vertical">${currentHtml}</span>`;
              cell.style.textAlign = 'left';
              cell.childNodes[0].childNodes[0]['style'].paddingTop   = '10px';
            }
          });
      }
    }
  }

  public formatCellWidths(panel: wjcGrid.GridPanel, row: number, col: number, cell: HTMLElement) {
    if (panel.cellType === wjcGrid.CellType.ColumnHeader) {
      let currentHtml = cell.innerHTML;
      switch (panel.columns[col].dataType) {
        case DataType.Boolean:
        case DataType.Number:
          panel.columns[col].size = 25;
          break;
        default:
          _.forEach(colsToResize, (columnBinding) => {
            if (panel.columns[col].binding === columnBinding?.binding) {
              panel.columns[col].size = columnBinding?.width;
            }
          });
      }
    }
  }


  public beginningCellSelectCallback(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs) {
    const binding = s.getColumn(e.col).binding;
    this.currentSelectedBinding = binding;

    const reverseColumnBinding: ColumnBinding = this.columnBindingEnumReverseMapping.get(binding);
    const rowColValue = s.cells.getCellData(e.row, e.col, true);
    const workItemId = s.cells.getCellData(e.row, ColumnBinding.ID, true);

    let concurrentEditingMessage: ConcurrentEditingMessage = new ConcurrentEditingMessage(this.currentUser);
    concurrentEditingMessage.workItemId = workItemId;
    concurrentEditingMessage.columnBinding = reverseColumnBinding;
    concurrentEditingMessage.value = rowColValue;

    this.inEditingModeInterval = setInterval(() => {
      // in this interval, we are getting the value from the panel's active editor, setting the value of the
      // message, then sending it. This occurs every second until the interval is cleared.
      concurrentEditingMessage.value = s.activeEditor.value;
      this.websocketService.publishToTopic(ConcurrentEditingTopics.CONCURRENT_EDIT_START, concurrentEditingMessage);
    }, 1000);
  }

  public cellEditEndedCallback(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs) {
    // Override the value changed from this cell edit
    // This is due to the fact that the flex.collectionView.items
    // hasn't been updated by the time this handler is fired
    const col = s.getColumn(e.col);
    const newValue = _.clone(s.cells.getCellData(e.row, col.binding, false));
    const overriddenValue = {[col.binding]: newValue};

    if (this.detailsSidenav.row === e.row) {
      this.detailsSidenav.updateSidenavFields(overriddenValue);
    }

    ListUtils.triggerFunctionIfColumnChange(s, e, [ColumnBinding.STATUS], ListUtils.updateDateCompleteCallback);
    ListUtils.triggerFunctionIfColumnChange(s, e, [ColumnBinding.STATUS], ListUtils.warnIfStatusChangedButQuantitiesNotEqual, this.messageService);
    this.publishSelectionChangingMessage(s, e);
  }

  // this is a help method to close out a completed cell edit and indicate that editing is stopped.
  private publishSelectionChangingMessage(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs) {
    // publish message that current selection ended
    if (!_.isNil(e.row) && !_.isNil(e.col)) {
      const rowColValue = this.flex.cells.getCellData(e.row, e.col, true);
      const workItemId = this.flex.cells.getCellData(e.row, ColumnBinding.ID, true);

      let concurrentEditingMessage: ConcurrentEditingMessage = new ConcurrentEditingMessage(this.currentUser);
      concurrentEditingMessage.workItemId = workItemId;
      concurrentEditingMessage.columnBinding = this.columnBindingEnumReverseMapping.get(this.currentSelectedBinding);
      concurrentEditingMessage.value = rowColValue;

      this.websocketService.publishToTopic(ConcurrentEditingTopics.CONCURRENT_EDIT_END, concurrentEditingMessage);
    }
  }

  public clearColumnFilters(): void {
    this.listInternalService.clearColumnFilters(this.filter, this.activeFilter);
  }

  public cellEditEndingCallback(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs) {
    // before cell edit ends completely, we clear the interval so the stream of edit messages stops.
    clearInterval(this.inEditingModeInterval);
    let col = s.getColumn(e.col);
    let cellData = this.flex.cells.getCellData(e.row, col.binding, false);

    // cellEditEnding has two behaviors for incoming values depending on which edit mode is used on the cell:
    //   For quick edit, flex.activeEditor will be null (and flex.activeEditor.value) and getCellData will return the incoming value
    //   For full edit, flex.activeEditor.value will hold the incoming value, while getCellData will return the previous value
    let cellWillBeBlank = ((_.isNil(this.flex.activeEditor) && _.isEmpty(cellData)) || _.isEmpty(this.flex.activeEditor.value));
    let activeEditorHasValue = (!_.isNil(this.flex.activeEditor) && !_.isNil(this.flex.activeEditor.value) && !_.isEmpty(this.flex.activeEditor.value));

    if (col.binding === ColumnBinding.LINKED_WORK_ORDER && activeEditorHasValue) {
      this.listInternalService.linkWorkOrderAndSave(this.flex.activeEditor.value, this.flex.collectionView.items[e.row]).subscribe({

        // WO linking was successful
        next: (_response) => {
          this.messageService.showSnackBar('Work order successfully linked and saved.', 'CLOSE', 5000);
          this.detailsSidenav.updateSidenavFields();
        },

        // WO linking was unsuccessful
        error: (_err) => {
          s.cells.setCellData(e.row, ColumnBinding.LINKED_WORK_ORDER, '', false, true);
          this.listInternalService.clearWOFieldsFromRow(e.row);
          this.detailsSidenav.updateSidenavFields();
          // User is notified of the error via http-error.interceptor
        }
      });

    } else if (col.binding === ColumnBinding.LINKED_WORK_ORDER && cellWillBeBlank) {
      s.cells.setCellData(e.row, ColumnBinding.LINKED_WORK_ORDER, '', false, true);
      this.listInternalService.clearWOFieldsFromRow(e.row);
    }
  }

  public restoreColumnPropertiesCallback(s: wjcGrid.FlexGrid, e: wjcGrid.CellRangeEventArgs) {
    _.forEach(this.columnsToUse, (column) => {
      if (column.binding === e.col) {
        s.getColumn(column.binding).isReadOnly = column.isReadOnly;
        return;
      }
    });
  }

  public toggleFilter(menuItem: string): void {
    this.listInternalService.toggleFilter(menuItem, this.filter);
    this.activeFilter = menuItem;
  }

  public saveColumnState(): void {
    this.columnLayoutService.saveColumnState(this.flex.columnLayout, this.flex.columns.frozen);
  }

  public restoreColumnState() {
    this.flex.columns.frozen = this.columnLayoutService.getPinnedColumns();
    let columnLayout = this.columnLayoutService.getColumnLayoutFromLocalStorage();

    if (!_.isNil(columnLayout) && !_.isEmpty(columnLayout)) {
      // Turn the columnLayout into an object so that the isReadOnly field for each column can be set,
      // then stringify to set the flex.columnLayout
      columnLayout = ListUtils.getColumnsToUseAsColumnLayoutString(JSON.parse(columnLayout).columns, this.editableFields);
      this.flex.columnLayout = columnLayout;

      this.flex.getColumn(ColumnBinding.STATUS).dataMap = statusDataMap;
      this.flex.getColumn(ColumnBinding.EEE_KIT).dataMap = kitValueArray;
      this.flex.getColumn(ColumnBinding.MECH_KIT).dataMap = kitValueArray;
      this.flex.getColumn(ColumnBinding.PICK_AND_PLACE_LOADING_PRIORITIES).dataMap = loadingPrioritiesMap;
      this.flex.getColumn(ColumnBinding.WORK_ORDER_EXISTS).dataMap = workOrderExistsStatusMap;
    } else {
      _.forEach(this.columnsToUse, (column) => {
        this.flex.columns.push(new wjcGrid.Column(column));
      });
    }
    ListUtils.setIsRequiredToFalse(this.flex.columns);
  }

  public saveChanges(additionalWorkItems?: HydratedWorkItem[]) {
    this.listInternalService.preprocessWorkItemsAndSave(additionalWorkItems);
  }

  public splitAndSaveWorkItems() {
    const selectedRow = this.flex.selectedRows[0].index;
    const currentRowQuantity = this.flex.cells.getCellData(selectedRow, ColumnBinding.QUANTITY, false);
    let dialogConfig = {
      title: 'Do you want to split this item?',
      content: '',
      data: {
        grid: this.flex,
        currentRowQuantity: currentRowQuantity,
        numberOfRows: 1,
        splitQuantity: 1,
      }
    }

    this.messageService.showDialog(SplitDialogComponent, {
      width: ApplicationConstants.STANDARD_DIALOG_WIDTH,
      data: dialogConfig
    });
  }

  public onExportDisplay(): void {
    let dialogConfig = new MatDialogConfig();

    dialogConfig.data = {
      grid: this.flex
    }

    this.dialog.open(ExportDialogComponent, dialogConfig);
  }

  public resolveAndSaveChanges() {
    let dialogConfig = new MatDialogConfig();

    // Selected row
    const currentItem = this.flex.selectedRows[0].collectionView.currentItem;

    // Find all siblings by parentLineItem.id
    const associatedItemsByParentId = ListUtils.getAssociatedItemsByParentID(this.flex.collectionView, currentItem)
    const quantityDelta = ListUtils.getQtyDelta(associatedItemsByParentId);

    // configure data for dialog
    dialogConfig.data = {
      grid: this.flex,
      workAuthorizationNumber: associatedItemsByParentId[0].parentLineItem.workAuthorizationNumber,
      items: associatedItemsByParentId,
      originalQuantity: _.sumBy(associatedItemsByParentId, (item) => item.quantity),
      qtyChange: quantityDelta
    }

    // open dialog.
    this.dialog.open(QuantityChangeDialogComponent, dialogConfig);
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      if (!_.isNil(subscription)) {
        subscription.unsubscribe();
      }
    });

    this.listInternalService.clearState();

    let promise = this.websocketService.disconnect();
    if (!_.isNil(promise)) promise.then(r => null);

    this.clearBodyCellTooltip();
    clearInterval(this.inEditingModeInterval);
  }

  private _handleSavedWorkOrderMessage(concurrentEditingMessage: ConcurrentEditingMessage) {
    const userName = concurrentEditingMessage.vistoolUser.displayName || concurrentEditingMessage.vistoolUser.username;
    const idx = this._getDataIndexByWorkItemId(concurrentEditingMessage.workItemId);
    let workAuthorizationPartNumber;
    if (idx !== null) {
      workAuthorizationPartNumber = this.flex.itemsSource._src[idx].workAuthorizationPartNumber;

      if (!this._isSameUser(concurrentEditingMessage.vistoolUser)) {
        this.messageService.showSnackBar(`User ${userName} has successfully saved a change associated with Part Number ${workAuthorizationPartNumber}.`, 'CLOSE', 5000);
      } else {
        this.messageService.showSnackBar('Successfully saved!', 'CLOSE');
      }
    }
  }

  private _handleEditStartedMessage(concurrentEditingMessage: ConcurrentEditingMessage) {
    if (!this._isSameUser(concurrentEditingMessage.vistoolUser)) {
      const column = this.flex.getColumn(ColumnBinding[concurrentEditingMessage.columnBinding]);
      // make sure that the column is in view, then if it is a date column, make sure the value is converted to a date object.
      if (!_.isNil(column) && column.dataType === DataType.Date && typeof concurrentEditingMessage.value === 'string') {
        concurrentEditingMessage.value = Utils.convertIsoDateStringstoDateObj(concurrentEditingMessage.value);
      }
      const normalizedValue = this.normalizeConcurrentEditingValue(concurrentEditingMessage.columnBinding, concurrentEditingMessage.value);
      const visibleIdx = this._getVisibleViewIndexByWorkItemId(concurrentEditingMessage.workItemId);
      const allIdx = this._getDataIndexByWorkItemId(concurrentEditingMessage.workItemId);
      if (!_.isNil(column)) {
        const columnIndex = column.binding;
        if (!_.isNil(visibleIdx)) {
          let cellElement = this.flex.cells.getCellElement(visibleIdx, columnIndex);
          // if the current value of the target cell is not the same as the value in the message, it needs to be updated.
          if (this.flex.cells.getCellData(visibleIdx, ColumnBinding[concurrentEditingMessage.columnBinding], false) !== normalizedValue) {
            // IMPORTANT: Do not use the this.flex.cells.setCellData method to update the cell value from a message. The reason is because
            // using that method carries with it a hidden refresh that kicks users out of edit mode. I don't entirely understand why, but
            // to prevent that behavior, instead update the value in the underlying flex.itemsSource._src array
            this.flex.itemsSource._src[allIdx][ColumnBinding[concurrentEditingMessage.columnBinding]] = normalizedValue;
            // once the array is update, the view needs to be refreshed, but we only want to specifically update the target cell. Do not use
            // refresh() or refreshCells() method here; instead specify a cell range that consists of just the target cell and call updateCellRange instead.
            this.flex.refreshRange(new wjcGrid.CellRange(visibleIdx, column.index, visibleIdx, column.index));
          }
          // only set the tooltip if the cell element is not null (i.e., it is in the view)
          if (!_.isNil(cellElement) && !cellElement.classList.contains('concurrent-editing-borders')) {
            this.flex.collectionView.items[visibleIdx].tooltip = {};
            this.flex.collectionView.items[visibleIdx].tooltip[ColumnBinding[concurrentEditingMessage.columnBinding]] = concurrentEditingMessage.vistoolUser.username || concurrentEditingMessage.vistoolUser.displayName;
            this.setEditTooltip(concurrentEditingMessage, visibleIdx);
          }
        } else if (!_.isNil(allIdx)) {
          if (_.isNil(this.flex.itemsSource._src[allIdx].tooltip)) {
            this.flex.itemsSource._src[allIdx].tooltip = {};
            this.flex.itemsSource._src[allIdx].tooltip[ColumnBinding[concurrentEditingMessage.columnBinding]] = concurrentEditingMessage.vistoolUser.username || concurrentEditingMessage.vistoolUser.displayName;
            this.setEditTooltip(concurrentEditingMessage, allIdx);
          }
          this.flex.itemsSource._src[allIdx][ColumnBinding[concurrentEditingMessage.columnBinding]] = normalizedValue;
        }
        else {
          this.messageService.showSnackBar('Error: Received an edit message from ' + concurrentEditingMessage.vistoolUser.username + ' for a row that cannot be found', 'CLOSE', 10000)
        }
      }
    }
  }

  private setEditTooltip(concurrentEditingMessage: ConcurrentEditingMessage, rowIdx: number) {
    const columnName = ColumnBinding[concurrentEditingMessage.columnBinding];
    let cellElement = this.flex.cells.getCellElement(rowIdx, columnName);
    if (_.isNil(cellElement)) return;
    let tooltipText = `Cell is being edited by ${concurrentEditingMessage.vistoolUser.username || concurrentEditingMessage.vistoolUser.displayName}`;
    cellElement.classList.add('concurrent-editing-tooltip');
    cellElement.classList.add('concurrent-editing-borders');
    cellElement.classList.remove('normal-cell-borders');
    let span = document.createElement('span');
    span.textContent = tooltipText;
    span.classList.add('tooltip-content');
    cellElement.appendChild(span);
  }

  private clearEditTooltip(concurrentEditingMessage: ConcurrentEditingMessage, rowIdx: number) {
    const columnName = ColumnBinding[concurrentEditingMessage.columnBinding];
    let cellElement = this.flex.cells.getCellElement(rowIdx, columnName);
    if (!_.isNil(cellElement)) {
      cellElement.classList.remove('concurrent-editing-borders');
      cellElement.classList.remove('concurrent-editing-tooltip');
      cellElement.classList.add('normal-cell-borders');
      if (!_.isNil(cellElement.children)) {
        _.forEach(cellElement.children, child => {
          if (child.classList.contains('tooltip-content')) {
            child.remove();
          }
        });
      }
    }
  }

  private _handleEditEndedMessage(concurrentEditingMessage: ConcurrentEditingMessage) {
    if (!this._isSameUser(concurrentEditingMessage.vistoolUser)) {
      const column = this.flex.getColumn(ColumnBinding[concurrentEditingMessage.columnBinding]);
      const normalizedValue = this.normalizeConcurrentEditingValue(concurrentEditingMessage.columnBinding, concurrentEditingMessage.value);
      const idxAll = this._getDataIndexByWorkItemId(concurrentEditingMessage.workItemId);
      const idxVisible = this._getVisibleViewIndexByWorkItemId(concurrentEditingMessage.workItemId);

      if (idxVisible !== null) {
        // if the current value of the target cell is not the same as the value in the message, it needs to be updated.
        if (this.flex.cells.getCellData(idxVisible, ColumnBinding[concurrentEditingMessage.columnBinding], false) !== normalizedValue) {
          // IMPORTANT: Do not use the this.flex.cells.setCellData method to update the cell value from a message. The reason is because
          // using that method carries with it a hidden refresh that kicks users out of edit mode. I don't entirely understand why, but
          // to prevent that behavior, instead update the value in the underlying flex.itemsSource._src array
          this.flex.itemsSource._src[idxAll][ColumnBinding[concurrentEditingMessage.columnBinding]] = normalizedValue;
          // once the array is update, the view needs to be refreshed, but we only want to specifically update the target cell. Do not use
          // refresh() or refreshCells() method here; instead specify a cell range that consists of just the target cell and call updateCellRange instead.
          this.flex.refreshRange(new wjcGrid.CellRange(idxVisible, column.index, idxVisible, column.index));
        }
        this.flex.collectionView.items[idxVisible].tooltip = undefined;
        this.clearEditTooltip(concurrentEditingMessage, idxVisible);
      } else if (idxAll !== null) {
        this.data._src[idxAll][ColumnBinding[concurrentEditingMessage.columnBinding]] = normalizedValue;
        this.flex.itemsSource._src[idxAll].tooltip = undefined;
        this.clearEditTooltip(concurrentEditingMessage, idxAll);
      } else {
        this.messageService.showSnackBar('Error: Received an edit message from ' + concurrentEditingMessage.vistoolUser.username + ' for a row that cannot be found', 'CLOSE', 10000)
      }
    }
  }

  private normalizeConcurrentEditingValue(columnBinding: ColumnBinding, value: any) {
    const column = this.flex.getColumn(ColumnBinding[columnBinding]);
    const dataMap = column?.dataMap as any;
    if (_.isNil(dataMap) || _.isNil(value)) {
      return value;
    }

    if (typeof dataMap.getKeyValue === 'function') {
      const mappedKey = dataMap.getKeyValue(value, false);
      return _.isNil(mappedKey) ? value : mappedKey;
    }

    const items = dataMap.collectionView?.items;
    if (!_.isArray(items)) {
      return value;
    }

    const selectedValuePath = dataMap.selectedValuePath || 'key';
    const displayMemberPath = dataMap.displayMemberPath || 'name';
    const mappedItem = items.find((item) => item?.[displayMemberPath] === value);
    return _.isNil(mappedItem?.[selectedValuePath]) ? value : mappedItem[selectedValuePath];
  }

  private _isSameUser(user: VisToolUser) {
    return (this.currentUser.username === user.username || this.currentUser.displayName === user.displayName)
  }

  private _getDataIndexByWorkItemId(workItemId: number) {
    const indexOfRow = this.flex.itemsSource._src.indexOf(this.flex.itemsSource._src.filter(item => item.id === workItemId)[0]);
    return indexOfRow >= 0 ? indexOfRow : null;
  }

  private _getVisibleViewIndexByWorkItemId(workItemId: number) {
    const indexOfRow = this.flex.itemsSource.items.indexOf(this.flex.itemsSource.items.filter(item => item.id === workItemId)[0]);
    return indexOfRow >= 0 ? indexOfRow : null;
  }

  private getHoveredBodyCell(target: HTMLElement | null): HTMLElement | null {
    if (_.isNil(target)) {
      return null;
    }

    const hoveredCell = target.closest('.wj-cell') as HTMLElement | null;
    if (_.isNil(hoveredCell) || _.isNil(hoveredCell.closest('.wj-cells'))) {
      return null;
    }

    return hoveredCell;
  }

  private isCellTextTruncated(cell: HTMLElement): boolean {
    return cell.scrollWidth > cell.clientWidth;
  }

  private clearBodyCellTooltip(): void {
    if (_.isNil(this.activeBodyTooltipCell)) {
      return;
    }

    this.bodyCellTooltip.hide();
    this.bodyCellTooltip.setTooltip(this.activeBodyTooltipCell, null);
    this.activeBodyTooltipCell = null;
  }
}