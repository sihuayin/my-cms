import apiClient from './client';

export interface Permission {
  id: string;
  resource: string;
  action: string;
  description: string | null;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  permissions: Permission[];
  _count?: { users: number };
}

export interface CreateRoleInput {
  name: string;
  description?: string;
  permissionIds?: string[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
}

export const rolesApi = {
  getRoles: (): Promise<Role[]> => apiClient.get('/roles').then((res) => res.data),

  getPermissions: (): Promise<Permission[]> =>
    apiClient.get('/roles/permissions').then((res) => res.data),

  getRole: (id: string): Promise<Role> => apiClient.get(`/roles/${id}`).then((res) => res.data),

  createRole: (data: CreateRoleInput): Promise<Role> =>
    apiClient.post('/roles', data).then((res) => res.data),

  updateRole: (id: string, data: UpdateRoleInput): Promise<Role> =>
    apiClient.patch(`/roles/${id}`, data).then((res) => res.data),

  updateRolePermissions: (id: string, permissionIds: string[]): Promise<Role> =>
    apiClient.patch(`/roles/${id}/permissions`, { permissionIds }).then((res) => res.data),

  deleteRole: (id: string): Promise<void> => apiClient.delete(`/roles/${id}`),
};
