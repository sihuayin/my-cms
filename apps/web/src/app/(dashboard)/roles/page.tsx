'use client';

import { useQuery } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Loader2, Shield } from 'lucide-react';
import { useState } from 'react';
import { rolesApi, type Role, type Permission } from '@/lib/api/roles';
import { useTranslations } from '@/i18n/useTranslations';
import { RoleName } from '@admin/shared';

const ADMIN_ROLE_NAME = 'ADMIN';

export default function RolesPage() {
  const { t } = useTranslations();
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [permissionsRole, setPermissionsRole] = useState<Role | null>(null);

  const {
    data: roles,
    isLoading,
    refetch,
  } = useQuery<Role[]>({
    queryKey: ['roles'],
    queryFn: () => rolesApi.getRoles(),
  });

  const handleDelete = async (role: Role) => {
    if (role.name === ADMIN_ROLE_NAME) {
      alert(t('roles.deleteAdmin'));
      return;
    }
    if (!confirm(t('roles.deleteConfirm'))) return;
    try {
      await rolesApi.deleteRole(role.id);
      refetch();
    } catch {
      const msg = (err as Error).message;
      if (msg.includes('assigned users')) {
        alert(t('roles.deleteHasUsers'));
      } else {
        alert(t('roles.deleteFailed'));
      }
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('roles.title')}</h1>
          <p className="text-gray-600">{t('roles.count', { count: roles?.length || 0 })}</p>
        </div>
        <button
          onClick={() => {
            setEditingRole(null);
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90"
        >
          <Plus size={18} />
          {t('roles.newRole')}
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('roles.tableName')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('roles.tableDescription')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('roles.tablePermissions')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {t('roles.tableActions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {roles?.map((role) => (
                <tr key={role.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Shield size={16} className="text-gray-400" />
                      <span className="font-medium text-gray-900">{role.name}</span>
                      {role.name === ADMIN_ROLE_NAME && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                          {RoleName.ADMIN}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {role.description || '—'}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {role.permissions.length}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setPermissionsRole(role)}
                      className="text-gray-400 hover:text-primary p-1 mr-1"
                      title={t('roles.managePermissions')}
                    >
                      <Shield size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setEditingRole(role);
                        setShowModal(true);
                      }}
                      className="text-gray-400 hover:text-primary p-1 mr-1"
                      title={t('common.edit')}
                    >
                      <Edit size={16} />
                    </button>
                    {role.name !== ADMIN_ROLE_NAME && (
                      <button
                        onClick={() => handleDelete(role)}
                        className="text-gray-400 hover:text-red-600 p-1"
                        title={t('common.delete')}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                    {role.name === ADMIN_ROLE_NAME && (
                      <span
                        className="text-gray-300 p-1 cursor-not-allowed"
                        title={t('roles.deleteAdmin')}
                      >
                        <Trash2 size={16} />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {roles?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    {t('roles.noRoles')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <RoleModal
          role={editingRole}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            refetch();
          }}
        />
      )}

      {permissionsRole && (
        <PermissionsModal
          role={permissionsRole}
          onClose={() => setPermissionsRole(null)}
          onSuccess={(updated) => {
            setPermissionsRole(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}

function RoleModal({
  role,
  onClose,
  onSuccess,
}: {
  role: Role | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t } = useTranslations();
  const [name, setName] = useState(role?.name || '');
  const [description, setDescription] = useState(role?.description || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (role) {
        await rolesApi.updateRole(role.id, { name, description });
      } else {
        await rolesApi.createRole({ name, description });
      }
      onSuccess();
    } catch {
      alert(t('roles.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          {role ? t('roles.editRole') : t('roles.newRole')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('roles.nameLabel')}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('roles.descriptionLabel')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md">
              {t('roles.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-primary text-white rounded-md disabled:opacity-50"
            >
              {isSaving ? t('roles.saving') : t('roles.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PermissionsModal({
  role,
  onClose,
  onSuccess,
}: {
  role: Role;
  onClose: () => void;
  onSuccess: (updated: Role) => void;
}) {
  const { t } = useTranslations();
  const [selected, setSelected] = useState<Set<string>>(
    new Set(role.permissions.map((p) => p.id))
  );
  const [isSaving, setIsSaving] = useState(false);

  const { data: allPermissions, isLoading } = useQuery<Permission[]>({
    queryKey: ['permissions'],
    queryFn: () => rolesApi.getPermissions(),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await rolesApi.updateRolePermissions(role.id, Array.from(selected));
      onSuccess(updated);
    } catch {
      alert(t('roles.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const togglePermission = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelected(next);
  };

  // Group permissions by resource
  const grouped = allPermissions?.reduce(
    (acc, p) => {
      if (!acc[p.resource]) acc[p.resource] = [];
      acc[p.resource].push(p);
      return acc;
    },
    {} as Record<string, Permission[]>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[80vh] flex flex-col">
        <h2 className="text-lg font-semibold mb-4">
          {t('roles.managePermissions')} — {role.name}
        </h2>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="animate-spin" size={24} />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4">
            {grouped &&
              Object.entries(grouped)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([resource, perms]) => (
                  <div key={resource}>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
                      {resource}
                    </h3>
                    <div className="space-y-1">
                      {perms.map((perm) => (
                        <label
                          key={perm.id}
                          className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded px-2 py-1"
                        >
                          <input
                            type="checkbox"
                            checked={selected.has(perm.id)}
                            onChange={() => togglePermission(perm.id)}
                            className="rounded border-gray-300 text-primary focus:ring-primary"
                          />
                          <span className="text-sm text-gray-800">
                            <span className="font-medium">{perm.action}</span>
                            {perm.description && (
                              <span className="text-gray-500 ml-1">— {perm.description}</span>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
          </form>
        )}

        <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md">
            {t('roles.cancel')}
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSaving}
            className="px-4 py-2 bg-primary text-white rounded-md disabled:opacity-50"
          >
            {isSaving ? t('roles.savingPermissions') : t('roles.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
