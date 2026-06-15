import * as _ from 'lodash';

export abstract class Local<DTO, L> {
  /**
   * Overwrites all of this object's properties with corresponding properties from `obj`. This is often called as the first step of the `fromDTO()` function.
   */
  public loadPropsFrom(obj: DTO | L): this {
    if (!obj) return;

    // Overwrite properties with vals from obj
    _.forOwn(this, (val, key) => {
      this[key] = obj[key];
    });
    return this;
  }

  /**
   * Populates properties in the object with properties from the supplied DTO.
   */
  public abstract loadFromDTO(dto: DTO): this;

  /**
   * Should return a new DTO object based on the values of the local object.
   */
  public abstract asDTO(): DTO;
}
