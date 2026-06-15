export abstract class VistoolUserRole {
  roleName: string;
  canComment: boolean = false;
  canEdit: boolean = false;
  isAdmin: boolean = false;
}

export class Viewer extends VistoolUserRole {
  roleName = VistoolUserRoleNames.VIEWER;
}

export class Commenter extends VistoolUserRole {
  roleName = VistoolUserRoleNames.COMMENTER;
  canComment = true;
}

export class Editor extends VistoolUserRole {
  roleName = VistoolUserRoleNames.EDITOR;
  canComment = true;
  canEdit = true;
}

export class Admin extends VistoolUserRole {
  roleName = VistoolUserRoleNames.ADMIN;
  canComment = true;
  canEdit = true;
  isAdmin = true;
}

export enum VistoolUserRoleNames {
  VIEWER = 'VIEWER',
  COMMENTER = 'COMMENTER',
  EDITOR = 'EDITOR',
  ADMIN = 'ADMIN',
}
