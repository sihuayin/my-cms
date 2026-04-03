// ─── Enums ───────────────────────────────────────────────────────────────────

export enum RoleName {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}

export enum PostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

// ─── User & Auth ─────────────────────────────────────────────────────────────

export interface UserResponse {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  roleId: string;
  role?: RoleResponse;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponse extends AuthTokens {
  user: UserResponse;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

// ─── Role & Permission ────────────────────────────────────────────────────────

export interface PermissionResponse {
  id: string;
  resource: string;
  action: string;
  description: string | null;
  createdAt: string;
}

export interface RoleResponse {
  id: string;
  name: RoleName;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  permissions?: PermissionResponse[];
}

// ─── Blog ────────────────────────────────────────────────────────────────────

export interface CategoryResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  creatorId: string | null;
}

export interface TagResponse {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  creatorId: string | null;
}

export interface PostResponse {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  author?: UserResponse;
  categoryId: string | null;
  category?: CategoryResponse | null;
  tags?: TagResponse[];
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PostListQuery extends PaginationQuery {
  status?: PostStatus;
  categoryId?: string;
  tagId?: string;
  authorId?: string;
  search?: string;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}
