export class TestUtils {

  /** Re-spies a property of spy object. This allows us to change the value of
   * a property after the spy has been declared.
   * 
   * @param spyObj Jasmine spy object
   * @param propName Key of a property within the spy object
   * @returns A new jasmine spy for the given property
   */
  static spyPropertyGetter<T, K extends keyof T>(spyObj: jasmine.SpyObj<T>, propName: K): jasmine.Spy<() => T[K]> {
    return Object.getOwnPropertyDescriptor(spyObj, propName)?.get as jasmine.Spy<() => T[K]>;
  }
}
