'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  tags: string[];
  coverImage: string;
  excerpt: string;
  content: string;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function BlogListPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, [categoryFilter]);

  async function fetchPosts() {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {};
      if (categoryFilter) params.category = categoryFilter;
      const res = await api.get<BlogPost[]>('/cms/blog', params);
      setPosts(res.data);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/cms/blog/${deleteTarget.id}`);
      toast.success('نوشته حذف شد');
      setDeleteTarget(null);
      fetchPosts();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در حذف نوشته');
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleTogglePublish(post: BlogPost) {
    try {
      await api.post(`/cms/blog/${post.id}/publish`);
      toast.success(post.published ? 'نوشته از انتشار خارج شد' : 'نوشته منتشر شد');
      fetchPosts();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در تغییر وضعیت');
    }
  }

  const categories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">نوشته‌ها</h1>
          <p className="text-text-hint text-sm mt-1">مدیریت نوشته‌های وبلاگ</p>
        </div>
        <Link
          href="/cms/blog/new"
          className="btn-primary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          نوشته جدید
        </Link>
      </div>

      {categories.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setCategoryFilter('')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              categoryFilter === ''
                ? 'bg-primary text-white'
                : 'bg-white text-text-secondary border border-gray-200 hover:bg-brand-neutral'
            }`}
          >
            همه
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-primary text-white'
                  : 'bg-white text-text-secondary border border-gray-200 hover:bg-brand-neutral'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <DataTable
        columns={[
          { key: 'title', header: 'عنوان', sortable: true },
          {
            key: 'category',
            header: 'دسته‌بندی',
            render: (item: BlogPost) => (
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary-50 text-primary">
                {item.category || '—'}
              </span>
            ),
          },
          {
            key: 'published',
            header: 'وضعیت',
            render: (item: BlogPost) => (
              <StatusBadge status={item.published ? 'approved' : 'pending'} />
            ),
          },
          {
            key: 'featured',
            header: 'ویژه',
            render: (item: BlogPost) => (
              item.featured ? (
                <span className="text-yellow-500">
                  <svg className="w-5 h-5 inline" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </span>
              ) : (
                <span className="text-text-hint">—</span>
              )
            ),
          },
          {
            key: 'createdAt',
            header: 'تاریخ',
            sortable: true,
            render: (item: BlogPost) => new Date(item.createdAt).toLocaleDateString('fa-IR'),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (item: BlogPost) => (
              <div className="flex gap-2">
                <Link
                  href={`/cms/blog/${item.id}`}
                  className="px-3 py-1 text-xs font-medium bg-primary-50 text-primary rounded-lg hover:bg-primary-100 transition-colors"
                >
                  ویرایش
                </Link>
                <button
                  onClick={() => handleTogglePublish(item)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                    item.published
                      ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100'
                      : 'bg-accent/10 text-accent hover:bg-accent/20'
                  }`}
                >
                  {item.published ? 'لغو انتشار' : 'انتشار'}
                </button>
                <button
                  onClick={() => setDeleteTarget(item)}
                  className="px-3 py-1 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  حذف
                </button>
              </div>
            ),
          },
        ]}
        data={posts}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجوی نوشته‌ها..."
        searchKeys={['title', 'category', 'slug']}
        loading={loading}
        emptyMessage="نوشته‌ای یافت نشد"
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="حذف نوشته"
        message={`آیا از حذف "${deleteTarget?.title}" اطمینان دارید؟ این عملیات قابل بازگشت نیست.`}
        confirmLabel="حذف"
        variant="danger"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
