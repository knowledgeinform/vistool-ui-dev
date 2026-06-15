import { Component, OnInit } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

interface Location {
  value: number;
  viewValue: string;
}

@Component({
  selector: 'app-line-item-detail',
  templateUrl: './line-item-detail.component.html',
  styleUrls: ['./line-item-detail.component.css']
})
export class LineItemDetailComponent implements OnInit {

  date = new UntypedFormControl(new Date());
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
  // TODO: connect this page to the backend and set the spinner to be visible until all API calls return
  isLoading = false;


  constructor() { }

  onNativeChange(e): void { // here e is a boolean, true if checked, otherwise false
    if (e.target.checked) {

    }
  }

  // eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
  ngOnInit(): void {
  }

}
