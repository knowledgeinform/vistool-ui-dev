export class MockFlexGrid {

  columns = {
    frozen: 0,
    push: (_arg) => 0,

  };

  getColumn = (_arg) => {
    return {
      dataMap: null,
      binding: null,
    }
  };

  autoSizeRow = (_arg1, _arg2) => {};

  hostElement = {
    addEventListener: (_arg1, _arg2) => {},
  };

  updatedLayout = {
    addHandler: (_arg) => {},
  };

  formatItem = {
    addHandler: (_arg) => {},
  };

  cellEditEnded = {
    addHandler: (_arg) => {},
  };

  cellEditEnding = {
    addHandler: (_arg) => {},
  };

  beginningEdit = {
    addHandler: (_arg) => {},
  };

  selectionChanging = {
    addHandler: (_arg) => {},
  };

  hitTest = (_arg1, _arg2) => {};

  rowHeaders = 'row_headers';
  columnHeaders = 'column_headers';

  cells = {
    getCellData: (_arg1, _arg2, _arg3) => {},
    setCellData: (_arg1, _arg2, _arg3, _arg4, _arg5) => {},
  }

  activeEditor = {
    value: null,
  }

  collectionView = {
    items: [
      {tooltip: null},
    ],
  }

  selectedRows = [
    {index: 0, collectionView: {currentItem: null}},
  ]

  rows = {
    filter: (_arg1, _arg2?) => {},
    indexOf: (_arg1, _arg2?) => {}
  }
}
