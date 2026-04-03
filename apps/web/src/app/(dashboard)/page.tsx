'use client';

import { useQuery } from '@tanstack/react-query';
import { Plus, FileText, Folder, Tags, Users } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { usePermissions } from '@/hooks/usePermissions';
import { useTranslations } from '@/i18n/useTranslations';

interface Stats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalCategories: number;
  totalTags: number;
  totalUsers: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { isAdmin } = usePermissions();
  const { t } = useTranslations();

  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [posts, categories, tags, users] = await Promise.all([
        apiClient.get('/posts?limit=1'),
        apiClient.get('/categories'),
        apiClient.get('/tags'),
        isAdmin ? apiClient.get('/users?limit=1') : Promise.resolve({ data: { meta: { total: 0 } } }),
      ]);

      const allPosts = await apiClient.get('/posts?limit=1000');
      const publishedCount = (allPosts.data.data as any[]).filter(
        (p) => p.status === 'PUBLISHED'
      ).length;

      return {
        totalPosts: posts.data.meta?.total || 0,
        publishedPosts: publishedCount,
        draftPosts: (posts.data.meta?.total || 0) - publishedCount,
        totalCategories: categories.data.length || 0,
        totalTags: tags.data.length || 0,
        totalUsers: users.data.meta?.total || 0,
      };
    },
  });

  const statCards = [
    {
      name: t('dashboard.totalPosts'),
      value: stats?.totalPosts || 0,
      icon: FileText,
      color: 'bg-blue-500',
      href: '/posts',
    },
    {
      name: t('dashboard.published'),
      value: stats?.publishedPosts || 0,
      icon: FileText,
      color: 'bg-green-500',
      href: '/posts?status=PUBLISHED',
    },
    {
      name: t('dashboard.drafts'),
      value: stats?.draftPosts || 0,
      icon: FileText,
      color: 'bg-yellow-500',
      href: '/posts?status=DRAFT',
    },
    {
      name: t('dashboard.categories'),
      value: stats?.totalCategories || 0,
      icon: Folder,
      color: 'bg-purple-500',
      href: '/categories',
    },
    {
      name: t('dashboard.tags'),
      value: stats?.totalTags || 0,
      icon: Tags,
      color: 'bg-pink-500',
      href: '/tags',
    },
    ...(isAdmin
      ? [
          {
            name: t('dashboard.users'),
            value: stats?.totalUsers || 0,
            icon: Users,
            color: 'bg-indigo-500',
            href: '/users',
          },
        ]
      : []),
  ];

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t('dashboard.welcome', { name: user?.firstName || user?.email?.split('@')[0] || '' })}
          </h1>
          <p className="text-gray-600">{t('dashboard.overview')}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm p-6 animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
              <div className="h-8 bg-gray-200 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <Link
              key={stat.name}
              href={stat.href}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="text-white" size={24} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('dashboard.quickActions')}</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/posts/new"
              className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
            >
              <Plus size={18} />
              {t('dashboard.newPost')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
