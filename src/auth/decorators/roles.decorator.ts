import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'USER';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
