'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Folder,
  Tags,
  Users,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { usePermissions } from '@/hooks/usePermissions';
import { useTranslations } from '@/i18n/useTranslations';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { can, isAdmin } = usePermissions();
  const { t } = useTranslations();
  const [collapsed, setCollapsed] = useState(false);

  const sidebarItems = [
    {
      name: t('nav.dashboard'),
      href: '/',
      icon: LayoutDashboard,
      permission: null,
    },
    {
      name: t('nav.posts'),
      href: '/posts',
      icon: FileText,
      permission: { resource: 'blog', action: 'read' },
    },
    {
      name: t('nav.categories'),
      href: '/categories',
      icon: Folder,
      permission: { resource: 'category', action: 'read' },
    },
    {
      name: t('nav.tags'),
      href: '/tags',
      icon: Tags,
      permission: { resource: 'tag', action: 'read' },
    },
    {
      name: t('nav.users'),
      href: '/users',
      icon: Users,
      permission: { resource: 'user', action: 'read' },
      roles: ['ADMIN'],
    },
    {
      name: t('nav.roles'),
      href: '/roles',
      icon: Shield,
      permission: { resource: 'role', action: 'read' },
      roles: ['ADMIN'],
    },
  ];

  const filteredItems = sidebarItems.filter((item) => {
    if (item.roles && !item.roles.includes(user?.role.name || '')) {
      return false;
    }
    if (item.permission && !can(item.permission.resource, item.permission.action)) {
      return false;
    }
    return true;
  });

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <aside
      className={cn(
        'bg-white border-r border-gray-200 flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="p-4 border-b border-gray-200">
        {!collapsed && (
          <h1 className="text-xl font-bold text-primary">{t('nav.adminPanel')}</h1>
        )}
        {collapsed && <div className="w-8 h-8 bg-primary rounded-md mx-auto" />}
      </div>

      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md transition-colors',
                isActive
                  ? 'bg-primary text-white'
                  : 'text-gray-700 hover:bg-gray-100',
                collapsed && 'justify-center'
              )}
            >
              <item.icon size={20} />
              {!collapsed && <span className="font-medium">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-gray-200 space-y-1">
        <LanguageSwitcher collapsed={collapsed} />

        <div
          className={cn(
            'flex items-center gap-3 px-3 py-2 text-gray-700',
            collapsed && 'justify-center'
          )}
        >
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">
              {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-medium text-sm truncate">
                {user?.firstName || user?.email?.split('@')[0]}
              </span>
              <span className="text-xs text-gray-500">{user?.role.name}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100 transition-colors w-full',
            collapsed && 'justify-center'
          )}
        >
          <LogOut size={20} />
          {!collapsed && <span className="font-medium">{t('nav.logout')}</span>}
        </button>
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-2 border-t border-gray-200 text-gray-500 hover:text-gray-700 flex justify-center"
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </aside>
  );
}
