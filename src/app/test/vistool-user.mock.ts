import {VisToolUser} from '../models/vistooluser/VistoolUser';
import {Admin, Viewer, VistoolUserRoleNames} from '../models/vistooluser/VisToolUserRole';

export class VistoolUserAdminMock extends VisToolUser {
  department = 'SES';
  displayName = 'Vistool Admin 1';
  email = "no@email.none";
  employeeId = '111111';
  group = 'SIG';
  office = 'E-400';
  phoneNumber = '777-777-7777';
  username = 'user1';
  vistoolUserRole = VistoolUserRoleNames.ADMIN;
  role = new Admin();
}

export class VistoolUserAdminMockTwo extends VisToolUser {
  department = 'SES';
  displayName = 'Vistool Admin 2';
  email = "no@email.none";
  employeeId = '111111';
  group = 'SIG';
  office = 'E-400';
  phoneNumber = '777-777-7777';
  username = 'user3';
  vistoolUserRole = VistoolUserRoleNames.ADMIN;
  role = new Admin();
}

export class VistoolUserViewerMock extends VisToolUser {
  department = 'SES';
  displayName = 'Vistool Viewer';
  email = "no@email.none";
  employeeId = '222222';
  group = 'SIG';
  office = 'E-400';
  phoneNumber = '777-777-7777';
  username = 'user2';
  vistoolUserRole = VistoolUserRoleNames.VIEWER;
  role = new Viewer();
}