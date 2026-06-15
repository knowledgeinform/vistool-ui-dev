declare namespace jasmine {
    interface Matchers<T> {
        toContainOnly(expected: any): boolean;
        toContainAnyOf(expected: any): boolean;
    }
}