import * as _ from 'lodash';

export const customMatchers = {
  toContainOnly: function() {
    return {
      compare: function(actualArray: any[], expectedSingleValue: any) {
        let result = {pass: false, message: ''};
        let uniqueArray = _.uniq(actualArray);
        result.pass = uniqueArray.length == 1 && uniqueArray[0] === expectedSingleValue;
        if (result.pass) {
          result.message = `Array ${actualArray.slice(0, 4)} contained only ${expectedSingleValue}`;
        } else {
          result.message = `Array ${_.isEmpty(actualArray) ? '<empty>' : actualArray.slice(0, 9)} did not contain only ${expectedSingleValue}`;
        }
        return result;
      }
    }
  },

  toContainAnyOf: function() {
    return {
      compare: function(actualArray: any[], expectedValues: any[]) {
        let result = {pass: false, message: ''};
        result.pass = expectedValues.some((value) => actualArray.includes(value));
        if (result.pass) {
          result.message = `Array ${actualArray.slice(0, 4)} contained one of ${expectedValues}`;
        } else {
          result.message = `Array ${actualArray.slice(0, 9)} did not contain any ${expectedValues}`;
        }
        return result;
      }
    }
  }
}