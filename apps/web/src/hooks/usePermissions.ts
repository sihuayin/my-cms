import { useAuthStore } from '@/stores/authStore';
import { RoleName } from '@admin/shared';

export function usePermissions() {
  const user = useAuthStore((state) => state.user);

  const checkPermission = (resource: string, action: string): boolean => {
    if (!user || !user.role || !user.role.permissions) {
      return false;
    }

    return user.role.permissions.some(
      (p) => p.resource === resource && p.action === action
    );
  };

  return {
    can: checkPermission,
    isAdmin: user?.role.name === RoleName.ADMIN,
    isEditor: user?.role.name === RoleName.EDITOR,
    isViewer: user?.role.name === RoleName.VIEWER,
    userRole: user?.role.name,
  };
}
