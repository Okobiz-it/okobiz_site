export interface PlatformRoleItem {
  id: string;
  name: string;
  description?: string | null;
  permissions: string[];
  isSystem?: boolean;
  isActive?: boolean;
  userCount?: number;
}

export interface AvailablePermissionItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface StaffRecord {
  id: string;
  name: string;
  email: string;
  username?: string | null;
  phone?: string | null;
  role?: string | null;
  role_id?: string | null;
  customRoleId?: string | null;
  customRoleName?: string | null;
  customRole?: {
    id: string;
    name: string;
    description?: string | null;
  } | null;
  isCustomPermissions?: boolean;
  customModules?: string[];
  permissions?: string[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EditStaffFormState {
  name: string;
  email: string;
  phone: string;
  roleTitle: string;
  role_id: string;
  newPassword: string;
}
