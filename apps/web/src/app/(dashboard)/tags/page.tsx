'use client';

import { useQuery } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { apiClient } from '@/lib/api';
import { usePermissions } from '@/hooks/usePermissions';
import { useTranslations } from '@/i18n/useTranslations';

interface Tag {
  id: string;
  name: string;
  slug: string;
  _count: { posts: number };
}

export default function TagsPage() {
  const { can } = usePermissions();
  const { t } = useTranslations();
  const [showModal, setShowModal] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);

  const { data: tags, isLoading, refetch } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: () => apiClient.get('/tags').then((res) => res.data),
  });

  const handleDelete = async (id: string) => {
    if (!confirm(t('tags.deleteConfirm'))) return;
    try {
      await apiClient.delete(`/tags/${id}`);
      refetch();
    } catch {
      alert(t('tags.deleteFailed'));
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('tags.title')}</h1>
          <p className="text-gray-600">{t('tags.count', { count: tags?.length || 0 })}</p>
        </div>
        {can('tag', 'create') && (
          <button
            onClick={() => {
              setEditingTag(null);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90"
          >
            <Plus size={18} />
            {t('tags.newTag')}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {tags?.map((tag) => (
            <div
              key={tag.id}
              className="bg-white rounded-lg shadow-sm px-4 py-3 flex items-center gap-3"
            >
              <div>
                <span className="font-medium text-gray-900">{tag.name}</span>
                <span className="text-gray-500 text-sm ml-2">{t('tags.postsCount', { count: tag._count.posts })}</span>
              </div>
              {can('tag', 'update') && (
                <button
                  onClick={() => {
                    setEditingTag(tag);
                    setShowModal(true);
                  }}
                  className="text-gray-400 hover:text-primary p-1"
                  title={t('common.edit')}
                >
                  <Edit size={16} />
                </button>
              )}
              {can('tag', 'delete') && tag._count.posts === 0 && (
                <button
                  onClick={() => handleDelete(tag.id)}
                  className="text-gray-400 hover:text-red-600 p-1"
                  title={t('common.delete')}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
          {tags?.length === 0 && (
            <div className="w-full text-center py-12 text-gray-500">
              {t('tags.noTags')}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <TagModal
          tag={editingTag}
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

function TagModal({
  tag,
  onClose,
  onSuccess,
}: {
  tag: Tag | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t } = useTranslations();
  const [name, setName] = useState(tag?.name || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (tag) {
        await apiClient.patch(`/tags/${tag.id}`, { name });
      } else {
        await apiClient.post('/tags', { name });
      }
      onSuccess();
    } catch {
      alert(t('tags.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          {tag ? t('tags.editTag') : t('tags.newTag')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('tags.nameLabel')}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md">
              {t('tags.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-primary text-white rounded-md disabled:opacity-50"
            >
              {isSaving ? t('tags.saving') : t('tags.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
