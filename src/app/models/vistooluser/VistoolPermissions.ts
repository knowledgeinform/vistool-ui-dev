export class VistoolPermissions {
  editableFields: string[] = [];

  constructor(editableFields?: string[]) {
    if (editableFields) {
      this.editableFields = editableFields;
    }
  }
}