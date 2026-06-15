import Utils from "./utils/utils";

export enum Kit {
  SHORT_PARTS = 'S',
  PARTIAL = 'P',
  YES = 'Y',
  NO = 'N'
}
export const kitValueArray = Utils.getWijmoDataMap(Object.keys(Kit));