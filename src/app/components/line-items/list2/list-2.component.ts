import { Component, OnInit } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { MatSidenav } from '@angular/material/sidenav';
import { Router } from '@angular/router';

export interface LineItem {
  lineNum: number;
  serialNum: number;
  location: string;
  // ett: string;
  // etc: string;
  // targetStart: string;
  technician: string;
  qtyComplete: string;
  // status: string // In Process, Completed, Blocked, etc.
  workOrder: string;
  // steps // list of strings?
}

interface Location {
  value: number;
  viewValue: string;
}

const ELEMENT_DATA: LineItem[] = [
  {lineNum: 1, serialNum: 223, location: 'SMT', technician: 'James Brennan', qtyComplete: '1/1', workOrder: 'F7480548009'},
  {lineNum: 2, serialNum: 102, location: 'SMT', technician: 'James Brennan', qtyComplete: '1/1', workOrder: null},
  {lineNum: 3, serialNum: 103, location: 'SMT', technician: 'James Brennan', qtyComplete: '1/1', workOrder: null},
  {lineNum: 4, serialNum: 104, location: 'Test', technician: 'James Brennan', qtyComplete: '1/1', workOrder: null},
  {lineNum: 5, serialNum: 105, location: 'Test', technician: 'James Brennan', qtyComplete: '1/1', workOrder: null},
  {lineNum: 6, serialNum: 106, location: 'Test', technician: 'James Brennan', qtyComplete: '1/1', workOrder: null},
  {lineNum: 7, serialNum: 107, location: 'SMT', technician: 'Matt Love', qtyComplete: '1/1', workOrder: null},
  {lineNum: 8, serialNum: 108, location: 'SMT',  technician: 'Matt Love', qtyComplete: '0/1', workOrder: null},
  {lineNum: 9, serialNum: 109, location: 'SMT', technician: 'Matt Love', qtyComplete: '0/1', workOrder: null},
  {lineNum: 10, serialNum: 110, location: 'SMT', technician: 'Matt Love', qtyComplete: '0/1', workOrder: null},
];

@Component({
  selector: 'app-list-2',
  templateUrl: './list-2.component.html',
  styleUrls: ['./list-2.component.css']
})
export class List2Component implements OnInit {

  title = 'Line Items';
  // TODO: connect this page to the backend and set the spinner to be visible until all API calls return
  isLoading = false;
  date = new UntypedFormControl(new Date());
  displayedColumns: string[] = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''];
  dataSource = ELEMENT_DATA;
  flag = false;
  options: string[] = ['Technician', 'Subsystem', 'Engineer'];
  opened: boolean;
  events: string[] = [];
  locations: Location[] = [
    { value: 1, viewValue: 'SMT' },
    { value: 2, viewValue: 'X-RAY' },
    { value: 3, viewValue: 'ATE' },
    { value: 4, viewValue: 'CM' }
  ];
  selectedLocation = 1;
  selectedPriority = '1';
  selectedEEEKit = 'N';
  selectedMechKit = 'N';
  selectedWO = 'BLANK';
  check = true;

  constructor() { }

  onNativeChange(e): void { // here e is a boolean, true if checked, otherwise false
    if (e.target.checked) {

    }
  }

  // eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
  ngOnInit(): void {
  }

  handlePanelClick(e): void {
    console.log(e);
  }
}
