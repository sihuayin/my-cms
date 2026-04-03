'use client';

import apiClient from './client';

export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  roleId: string;
  role?: { id: string; name: string; description: string | null };
}

export interface CreateUserInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  roleId?: string;
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
}

export interface AssignRoleInput {
  roleId: string;
}

export interface UsersResponse {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const usersApi = {
  getUsers: (params?: { page?: number; limit?: number }): Promise<UsersResponse> =>
    apiClient.get('/users', { params }).then((res) => res.data),

  getUser: (id: string): Promise<User> => apiClient.get(`/users/${id}`).then((res) => res.data),

  createUser: (data: CreateUserInput): Promise<User> =>
    apiClient.post('/users', data).then((res) => res.data),

  updateUser: (id: string, data: UpdateUserInput): Promise<User> =>
    apiClient.patch(`/users/${id}`, data).then((res) => res.data),

  deleteUser: (id: string): Promise<void> => apiClient.delete(`/users/${id}`),

  assignRole: (id: string, data: AssignRoleInput): Promise<User> =>
    apiClient.patch(`/users/${id}/role`, data).then((res) => res.data),
};
