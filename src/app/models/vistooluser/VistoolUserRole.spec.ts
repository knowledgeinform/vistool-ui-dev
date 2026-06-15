import {Viewer, Commenter, Admin, Editor, VistoolUserRoleNames} from './VisToolUserRole';

describe('Viewer', () => {
  it('should create an instance', () => {
    const viewer = new Viewer();
    expect(viewer).toBeTruthy();
    expect(viewer.roleName).toEqual(VistoolUserRoleNames.VIEWER);
    expect(viewer.canEdit).toEqual(false);
    expect(viewer.canComment).toEqual(false);
    expect(viewer.isAdmin).toEqual(false);
  });
});

describe('Commenter', () => {
  it('should create an instance', () => {
    const viewer = new Commenter();
    expect(viewer).toBeTruthy();
    expect(viewer.roleName).toEqual(VistoolUserRoleNames.COMMENTER);
    expect(viewer.canEdit).toEqual(false);
    expect(viewer.canComment).toEqual(true);
    expect(viewer.isAdmin).toEqual(false);
  });
});

describe('Editor', () => {
  it('should create an instance', () => {
    const viewer = new Editor();
    expect(viewer).toBeTruthy();
    expect(viewer.roleName).toEqual(VistoolUserRoleNames.EDITOR);
    expect(viewer.canEdit).toEqual(true);
    expect(viewer.canComment).toEqual(true);
    expect(viewer.isAdmin).toEqual(false);
  });
});

describe('Admin', () => {
  it('should create an instance', () => {
    const viewer = new Admin();
    expect(viewer).toBeTruthy();
    expect(viewer.roleName).toEqual(VistoolUserRoleNames.ADMIN);
    expect(viewer.canEdit).toEqual(true);
    expect(viewer.canComment).toEqual(true);
    expect(viewer.isAdmin).toEqual(true);
  });
});
