import * as _ from 'lodash';

function isPlainObject(value: any): boolean {
  return _.isPlainObject(value);
}

export function getChangedPaths(originalValue: any, updatedValue: any, basePath: string = ''): string[] {
  const keys = _.union(_.keys(originalValue || {}), _.keys(updatedValue || {}));
  const changedPaths: string[] = [];

  keys.forEach((key) => {
    const path = basePath ? `${basePath}.${key}` : key;
    const originalFieldValue = _.get(originalValue, key);
    const updatedFieldValue = _.get(updatedValue, key);

    if (isPlainObject(originalFieldValue) || isPlainObject(updatedFieldValue)) {
      changedPaths.push(...getChangedPaths(originalFieldValue || {}, updatedFieldValue || {}, path));
      return;
    }

    if (!_.isEqual(originalFieldValue, updatedFieldValue)) {
      changedPaths.push(path);
    }
  });

  return changedPaths;
}
