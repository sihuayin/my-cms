import { RoleName } from '../types';

export const ROLE_NAMES = Object.values(RoleName) as string[];

export const DEFAULT_ADMIN_EMAIL = 'admin@example.com';
export const DEFAULT_ADMIN_PASSWORD = 'Admin@123!';

export const JWT_ACCESS_EXPIRY = '15m';
export const JWT_REFRESH_EXPIRY = '7d';

export const BCRYPT_SALT_ROUNDS = 12;

export const API_PREFIX = '/api';
export const AUTH_PREFIX = '/auth';
export const USERS_PREFIX = '/users';
export const ROLES_PREFIX = '/roles';
export const POSTS_PREFIX = '/posts';
export const CATEGORIES_PREFIX = '/categories';
export const TAGS_PREFIX = '/tags';
