import {
  Admin,
  Commenter,
  Editor,
  Viewer,
  VistoolUserRole,
  VistoolUserRoleName,
  VistoolUserRoleNames
} from './VisToolUserRole';
import { VistoolUserDTO } from './VistoolUserDTO';
import { Local } from '../local';
import * as _ from 'lodash';

export class VisToolUser extends Local<VistoolUserDTO, VisToolUser> {
  readonly department?: string;
  readonly displayName?: string;
  readonly email?: string;
  readonly employeeId?: string;
  readonly employeeGroup?: string;
  readonly office?: string;
  readonly phoneNumber?: string;
  readonly username?: string;
  vistoolUserRole: VistoolUserRoleName;
  role: VistoolUserRole;

  constructor() {
    super();
  }

  public loadFromDTO(dto: VistoolUserDTO) {
    if (!dto) return this;

    _.merge(this, dto);

    switch (dto.vistoolUserRole) {
      case VistoolUserRoleNames.VIEWER:
        this.role = new Viewer();
        break;
      case VistoolUserRoleNames.COMMENTER:
        this.role = new Commenter();
        break;
      case VistoolUserRoleNames.EDITOR:
        this.role = new Editor();
        break;
      case VistoolUserRoleNames.ADMIN:
        this.role = new Admin();
        break;
      default:
        this.role = new Viewer();
        this.role.roleName = dto.vistoolUserRole;
        break;
    }

    return this;
  }

  public asDTO(): VistoolUserDTO {
    const dto: Required<VistoolUserDTO> = {
      department: this.department,
      displayName: this.displayName,
      email: this.email,
      employeeId: this.employeeId,
      employeeGroup: this.employeeGroup,
      office: this.office,
      phoneNumber: this.phoneNumber,
      username: this.username,
      vistoolUserRole: this.vistoolUserRole,
    };
    return dto;
  }
}