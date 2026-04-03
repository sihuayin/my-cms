'use client';

import { useQuery } from '@tanstack/react-query';
import { Plus, Edit, UserX, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { usersApi, type User } from '@/lib/api/users';
import { rolesApi, type Role } from '@/lib/api/roles';
import { useTranslations } from '@/i18n/useTranslations';
import { RoleName } from '@admin/shared';

const ADMIN_EMAIL = 'admin@example.com';

export default function UsersPage() {
  const { t } = useTranslations();
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const {
    data: usersData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getUsers({ page: 1, limit: 100 }),
  });

  const users = usersData?.data ?? [];

  const handleDelete = async (user: User) => {
    if (user.email === ADMIN_EMAIL) {
      alert(t('users.deleteAdmin'));
      return;
    }
    if (!confirm(t('users.deleteConfirm'))) return;
    try {
      await usersApi.deleteUser(user.id);
      refetch();
    } catch {
      alert(t('users.deleteFailed'));
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('users.title')}</h1>
          <p className="text-gray-600">{t('users.count', { count: usersData?.meta.total ?? 0 })}</p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90"
        >
          <Plus size={18} />
          {t('users.newUser')}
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
                  {t('users.tableName')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('users.tableEmail')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('users.tableRole')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('users.tableStatus')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t('users.tableLastLogin')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {t('users.tableActions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-primary">
                          {user.firstName?.[0]?.toUpperCase() ||
                            user.lastName?.[0]?.toUpperCase() ||
                            user.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">
                          {[user.firstName, user.lastName].filter(Boolean).join(' ') ||
                            '—'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                      {user.role?.name === RoleName.ADMIN
                        ? t('nav.roles') + ' ' + RoleName.ADMIN
                        : user.role?.name ?? '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        user.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {user.isActive ? t('users.activeLabel') : t('users.inactiveLabel')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleDateString()
                      : t('users.never')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setEditingUser(user);
                        setShowModal(true);
                      }}
                      className="text-gray-400 hover:text-primary p-1 mr-1"
                      title={t('common.edit')}
                    >
                      <Edit size={16} />
                    </button>
                    {user.email !== ADMIN_EMAIL ? (
                      <button
                        onClick={() => handleDelete(user)}
                        className="text-gray-400 hover:text-red-600 p-1"
                        title={t('common.delete')}
                      >
                        <UserX size={16} />
                      </button>
                    ) : (
                      <span className="text-gray-300 p-1 cursor-not-allowed" title={t('users.deleteAdmin')}>
                        <UserX size={16} />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {t('users.noUsers')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <UserModal
          user={editingUser}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}

function UserModal({
  user,
  onClose,
  onSuccess,
}: {
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t } = useTranslations();
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState(user?.roleId ?? '');
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [isSaving, setIsSaving] = useState(false);

  const { data: roles } = useQuery<Role[]>({
    queryKey: ['roles'],
    queryFn: () => rolesApi.getRoles(),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (user) {
        await usersApi.updateUser(user.id, { firstName: firstName || undefined, lastName: lastName || undefined, isActive });
        if (roleId && roleId !== user.roleId) {
          await usersApi.assignRole(user.id, { roleId });
        }
      } else {
        if (!password) {
          alert(t('users.passwordLabel') + ' is required');
          setIsSaving(false);
          return;
        }
        await usersApi.createUser({
          email,
          password,
          firstName: firstName || undefined,
          lastName: lastName || undefined,
          roleId: roleId || undefined,
        });
      }
      onSuccess();
    } catch {
      alert(t('users.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          {user ? t('users.editUser') : t('users.newUser')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.nameLabel')}
            </label>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.lastNameLabel')}
            </label>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.emailLabel')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required={!user}
              disabled={!!user}
            />
          </div>
          {!user && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('users.passwordLabel')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.roleLabel')}
            </label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">—</option>
              {roles?.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
          {user && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="isActive" className="text-sm text-gray-700">
                {t('users.activeLabel')}
              </label>
            </div>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md">
              {t('users.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-primary text-white rounded-md disabled:opacity-50"
            >
              {isSaving ? t('users.saving') : t('users.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
