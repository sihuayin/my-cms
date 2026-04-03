'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Edit, Trash2, Eye, Archive, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { usePermissions } from '@/hooks/usePermissions';
import { useTranslations } from '@/i18n/useTranslations';
import { formatRelative } from '@/lib/format';
import { PostStatus } from '@admin/shared';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: { id: string; email: string; firstName: string | null; lastName: string | null };
  category: { id: string; name: string; slug: string } | null;
  tags: Array<{ id: string; name: string; slug: string }>;
}

interface PaginatedPosts {
  data: Post[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

const statusColors: Record<PostStatus, { bg: string; text: string }> = {
  [PostStatus.DRAFT]: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  [PostStatus.PUBLISHED]: { bg: 'bg-green-100', text: 'text-green-800' },
  [PostStatus.ARCHIVED]: { bg: 'bg-gray-100', text: 'text-gray-800' },
};

const statusLabel: Record<PostStatus, string> = {
  [PostStatus.DRAFT]: '',
  [PostStatus.PUBLISHED]: '',
  [PostStatus.ARCHIVED]: '',
};

export default function PostsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { can } = usePermissions();
  const { t } = useTranslations();
  const status = searchParams.get('status') as PostStatus | null;
  const page = parseInt(searchParams.get('page') || '1');

  const { data, isLoading } = useQuery<PaginatedPosts>({
    queryKey: ['posts', { status, page }],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set('limit', '20');
      params.set('page', page.toString());
      if (status) params.set('status', status);
      return apiClient.get(`/posts?${params.toString()}`).then((res) => res.data);
    },
  });

  const statusT = (s: PostStatus) => {
    switch (s) {
      case PostStatus.DRAFT: return t('posts.draft');
      case PostStatus.PUBLISHED: return t('posts.publishedStatus');
      case PostStatus.ARCHIVED: return t('posts.archivedStatus');
    }
  };

  const handleStatusChange = async (postId: string, action: 'publish' | 'archive') => {
    try {
      await apiClient.post(`/posts/${postId}/${action}`);
      router.refresh();
    } catch (error) {
      console.error('Failed to update post status:', error);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm(t('posts.deleteConfirm'))) return;
    try {
      await apiClient.delete(`/posts/${postId}`);
      router.refresh();
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('posts.title')}</h1>
          <p className="text-gray-600">
            {t('posts.totalPosts', { count: data?.meta.total || 0 })}
          </p>
        </div>

        {can('blog', 'create') && (
          <Link
            href="/posts/new"
            className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
          >
            <Plus size={18} />
            {t('posts.newPost')}
          </Link>
        )}
      </div>

      <div className="mb-4 flex gap-2">
        <button
          onClick={() => router.push('/posts')}
          className={`px-3 py-1 rounded-md text-sm ${
            !status ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {t('posts.all')}
        </button>
        <button
          onClick={() => router.push('/posts?status=DRAFT')}
          className={`px-3 py-1 rounded-md text-sm ${
            status === PostStatus.DRAFT
              ? 'bg-yellow-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {t('posts.drafts')}
        </button>
        <button
          onClick={() => router.push('/posts?status=PUBLISHED')}
          className={`px-3 py-1 rounded-md text-sm ${
            status === PostStatus.PUBLISHED
              ? 'bg-green-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {t('posts.published')}
        </button>
        <button
          onClick={() => router.push('/posts?status=ARCHIVED')}
          className={`px-3 py-1 rounded-md text-sm ${
            status === PostStatus.ARCHIVED
              ? 'bg-gray-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {t('posts.archived')}
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('posts.tableTitle')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('posts.tableStatus')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('posts.tableCategory')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('posts.tableAuthor')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('posts.tableUpdated')}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('posts.tableActions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data?.data.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{post.title}</div>
                      <div className="text-sm text-gray-500">{post.slug}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          statusColors[post.status].bg
                        } ${statusColors[post.status].text}`}
                      >
                        {statusT(post.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {post.category?.name || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {post.author.firstName
                        ? `${post.author.firstName} ${post.author.lastName || ''}`
                        : post.author.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatRelative(post.updatedAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {can('blog', 'update') && (
                          <>
                            <Link
                              href={`/posts/${post.id}`}
                              className="text-gray-400 hover:text-primary p-1"
                              title={t('common.edit')}
                            >
                              <Edit size={18} />
                            </Link>
                            {post.status === PostStatus.DRAFT && can('blog', 'publish') && (
                              <button
                                onClick={() => handleStatusChange(post.id, 'publish')}
                                className="text-gray-400 hover:text-green-600 p-1"
                                title={t('posts.published')}
                              >
                                <Eye size={18} />
                              </button>
                            )}
                            {post.status === PostStatus.PUBLISHED && can('blog', 'archive') && (
                              <button
                                onClick={() => handleStatusChange(post.id, 'archive')}
                                className="text-gray-400 hover:text-gray-600 p-1"
                                title={t('posts.archived')}
                              >
                                <Archive size={18} />
                              </button>
                            )}
                            {can('blog', 'delete') && (
                              <button
                                onClick={() => handleDelete(post.id)}
                                className="text-gray-400 hover:text-red-600 p-1"
                                title={t('common.delete')}
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {data?.data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      {t('posts.noPosts')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data && data.meta.totalPages > 1 && (
            <div className="mt-4 flex justify-center gap-2">
              {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => router.push(`/posts?page=${p}${status ? `&status=${status}` : ''}`)}
                  className={`px-3 py-1 rounded-md text-sm ${
                    p === page ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
