export interface BizPosPermissionItem {
  id: number;
  name: string;
  code: string;
  module?: string;
}

export interface BizPosModuleItem {
  id: string;
  code: string;
  name: string;
  description: string;
  href: string;
}

export interface BizPosStaffPermissionEntry {
  role_id: number;
  permission_id: number;
  permission: BizPosPermissionItem;
}

export interface BizPosRoleItem {
  id: number;
  name: string;
  description?: string | null;
}

export interface BizPosStaffRecord {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
  role_id: number;
  is_active: boolean;
  created_at?: string;
  role?: {
    id: number;
    name: string;
    description?: string | null;
    permissions?: BizPosStaffPermissionEntry[];
  } | null;
  modules?: string[];
}

export function generateBizPosPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}
