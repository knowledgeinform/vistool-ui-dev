import { Step } from "../Step";
import Utils from "./utils";

describe('Utils', () => {

    it("should return empty string if value is null", () => {
        // Pass a value to the 
        const nullIsEmptyString = Utils.nullToString(null);
        expect(nullIsEmptyString).toBe('');
    });

    it('should return a string if the value is a string', () => {
        const nullIsEmptyString = Utils.nullToString("test");
        expect(nullIsEmptyString).toBe('test');
    });

}); 