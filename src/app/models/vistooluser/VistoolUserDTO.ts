import {VistoolUserRoleNames} from './VisToolUserRole';

export class VistoolUserDTO {
  department?: string;
  displayName?: string;
  email?: string;
  employeeId?: string;
  employeeGroup?: string;
  office?: string;
  phoneNumber?: string;
  username?: string;
  vistoolUserRole: VistoolUserRoleNames = VistoolUserRoleNames.VIEWER;

  constructor() {
  }
}
