'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function PagesListPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Page | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchPages();
  }, []);

  async function fetchPages() {
    setLoading(true);
    try {
      const res = await api.get<Page[]>('/cms/pages');
      setPages(res.data);
    } catch {
      setPages([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/cms/pages/${deleteTarget.id}`);
      toast.success('برگه حذف شد');
      setDeleteTarget(null);
      fetchPages();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در حذف برگه');
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">برگه‌ها</h1>
          <p className="text-text-hint text-sm mt-1">مدیریت برگه‌های سایت</p>
        </div>
        <Link
          href="/cms/pages/new"
          className="btn-primary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          برگه جدید
        </Link>
      </div>

      <DataTable
        columns={[
          { key: 'title', header: 'عنوان', sortable: true },
          {
            key: 'slug',
            header: 'اسلاگ',
            render: (item: Page) => (
              <code className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-text-secondary">
                {item.slug}
              </code>
            ),
          },
          {
            key: 'published',
            header: 'وضعیت',
            render: (item: Page) => (
              <StatusBadge status={item.published ? 'approved' : 'pending'} />
            ),
          },
          {
            key: 'updatedAt',
            header: 'آخرین ویرایش',
            sortable: true,
            render: (item: Page) => new Date(item.updatedAt).toLocaleDateString('fa-IR'),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (item: Page) => (
              <div className="flex gap-2">
                <Link
                  href={`/cms/pages/${item.id}`}
                  className="px-3 py-1 text-xs font-medium bg-primary-50 text-primary rounded-lg hover:bg-primary-100 transition-colors"
                >
                  ویرایش
                </Link>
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
        data={pages}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجوی برگه‌ها..."
        searchKeys={['title', 'slug']}
        loading={loading}
        emptyMessage="برگه‌ای یافت نشد"
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="حذف برگه"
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
