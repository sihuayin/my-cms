import { SetMetadata } from '@nestjs/common';

// Role name constants
export const RoleName = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
  VIEWER: 'VIEWER',
} as const;

export type RoleName = typeof RoleName[keyof typeof RoleName];

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);
