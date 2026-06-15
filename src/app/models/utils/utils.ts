import { ComponentFactoryResolver } from '@angular/core';
import { DataMap } from '@grapecity/wijmo.grid';
import * as _ from 'lodash';

export default class Utils {
    static convertIsoDateStringstoDateObj(object: any): void {
        for (const k in object) {
            if (typeof object[k] === 'object') {
                this.convertIsoDateStringstoDateObj(object[k]);
            } else {
                if (k.includes('date') || k.includes('Date') || k.includes('estimate')) {
                    object[k] = new Date(object[k]);
                }
            }
        }
    }

    /**
     * Convert string date object to either actual date object or string.
     *
     * @param object date object to convert
     * @param toISOString whether to convert date to ISO string
     */
    static convertStringDateObjToStrings(object: any, toISOString?: boolean): void {
        for (const k in object) {
            // checks that is is an object but not a Date object.
            if (typeof object[k] === 'object') {
                this.convertStringDateObjToStrings(object[k], toISOString);
            } else {
                if (k.includes('date') || k.includes('Date') || k.includes('estimate')) {
                    if (!_.isNil(object[k])) {
                        object[k] = (toISOString ? new Date(object[k]).toISOString() : new Date(object[k]));
                    }
                }
            }
        }
    }

    static clearStatus(object: any): void {
        for (const k in object) {
            if (typeof object[k] === 'object') {
                this.clearStatus(object[k]);
            } else {
                if (k.includes('status')) {
                    object[k] = '';
                }
            }
        }
    }

    public static pushNewColumn(object: any, cb?): void {
        _.forIn((object), (v, k) => {
            if (_.isObject(v)) {
                this.pushNewColumn(v, cb);
            } else if (_.isNull(v)) {
                cb(_.startCase(k));
            }
        });
    }

    public static createPairsForWijmoDataMap(enumOrArray) {
        let pairs = [];
        for (let keyOrIndex in enumOrArray) {
            if (Array.isArray(enumOrArray)) {
                // Array index here
                pairs.push({ key: enumOrArray[keyOrIndex], name: enumOrArray[keyOrIndex] })
            } else if (typeof enumOrArray === 'object') {
                // Enum/dictionary key here
                pairs.push({ key: keyOrIndex, name: enumOrArray[keyOrIndex] });
            }
        }
        return pairs;
    }

    public static getWijmoDataMap(enumOrArray) {
        let pairs = this.createPairsForWijmoDataMap(enumOrArray);
        return new DataMap(pairs, 'key', 'name');
    }

    public static getWijmoDataMapWithExclusions(enumOrArray, exclusions: any[]) {
        let pairs = this.createPairsForWijmoDataMap(enumOrArray);
        _.forEach(exclusions, (exclusion) => {
            pairs = pairs.filter(function (item) {
                return item.name !== exclusion;
            });
        })
        return new DataMap(pairs, 'key', 'name');
    }

    public static setStepsToFormattedString(object: any) {
        let stringFormat: string;
        const formatter = (step) => `${step.formattedString}`;
        for (const k in object) {
            if (typeof object[k] === 'object') {
                // Format next steps
                if (object[k]['nextSteps']) {
                    object[k]['nextSteps'] = this.sliceObjectIntoString(object[k]['nextSteps'], formatter);
                }
                // Format currentStep
                if (object[k]['currentStep']) {                    
                    if ((!_.isNil(object[k]['currentStep']))) {
                        stringFormat = `${object[k]['currentStep']['formattedString']}`;
                    }
                    object[k]['currentStep'] = stringFormat;
                }
            }
        }
    }

    private static sliceObjectIntoString(stepData, formatter) {
        return _.map(stepData, formatter).slice(0).join(", ")
    }

    // This helper function checks if the stepData is null, and otherwise returns an empty string
    public static nullToString(stepData) {
        return (!_.isNil(stepData)) ? stepData : "";
    }

    public static formatResponse(object: any) {
        Utils.convertIsoDateStringstoDateObj(object);
        Utils.setStepsToFormattedString(object);
    }
}
