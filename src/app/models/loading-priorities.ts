import Utils from "./utils/utils";

export enum LoadingPriorities {
  TBD = '',
  LABEL = 'label',
  LABEL_AND_LOAD = 'label and load',
  LABELED = 'labeled',
  LABELED_AND_LOAD = 'labeled and load',
  LOADED = 'loaded',
  UNLOAD = 'unload',
  UNLOADED = 'unloaded',
  POP_UP = 'pop up',
  POPPED_UP = 'popped up'
}
export const loadingPrioritiesMap = Utils.getWijmoDataMapWithExclusions(LoadingPriorities, [LoadingPriorities.TBD]);
