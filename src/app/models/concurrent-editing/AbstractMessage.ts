import {VisToolUser} from "../vistooluser/VistoolUser";

export abstract class AbstractMessage {
  vistoolUser: VisToolUser;

  protected constructor(vistoolUser: VisToolUser) {
    this.vistoolUser = vistoolUser;
  }
}
