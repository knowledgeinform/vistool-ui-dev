import { VistoolUserRoleName, VistoolUserRoleNames } from './VisToolUserRole';

export class VistoolUserDTO {
  department?: string;
  displayName?: string;
  email?: string;
  employeeId?: string;
  employeeGroup?: string;
  office?: string;
  phoneNumber?: string;
  username?: string;
  vistoolUserRole: VistoolUserRoleName = VistoolUserRoleNames.VIEWER;

  constructor() {
  }
}