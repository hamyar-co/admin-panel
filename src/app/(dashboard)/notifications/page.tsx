'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface AdminNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

interface BroadcastPayload {
  userIds: string;
  title: string;
  body: string;
  type: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState<BroadcastPayload>({
    userIds: '',
    title: '',
    body: '',
    type: 'system',
  });

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    setLoading(true);
    try {
      const res = await api.get<AdminNotification[]>('/notifications', { limit: 50 });
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/notifications/${id}`);
      toast.success('اعلان حذف شد');
      setDeletingId(null);
      fetchItems();
    } catch (err) {
      toast.error((err as Error).message || 'خطا در حذف اعلان');
    }
  }

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    const userIds = form.userIds
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (userIds.length === 0 || !form.title.trim() || !form.body.trim()) {
      toast.error('لطفاً همه فیلدها را پر کنید');
      return;
    }
    setSending(true);
    try {
      const res = await api.post<{ sent: number }>('/notifications/broadcast', {
        userIds,
        title: form.title,
        body: form.body,
        type: form.type,
      });
      toast.success(`${res.data.sent} اعلان ارسال شد`);
      setShowBroadcast(false);
      setForm({ userIds: '', title: '', body: '', type: 'system' });
      fetchItems();
    } catch (err) {
      toast.error((err as Error).message || 'خطا در ارسال');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">اعلان‌ها</h1>
          <p className="text-text-hint text-sm mt-1">ارسال و مدیریت اعلان‌های سیستمی</p>
        </div>
        <button
          onClick={() => setShowBroadcast(true)}
          className="btn-primary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          ارسال همگانی
        </button>
      </div>

      <DataTable
        columns={[
          { key: 'type', header: 'نوع', sortable: true },
          { key: 'title', header: 'عنوان', sortable: true },
          { key: 'body', header: 'متن' },
          {
            key: 'readAt',
            header: 'وضعیت',
            render: (n: AdminNotification) => (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                  n.readAt ? 'bg-gray-100 text-gray-600' : 'bg-blue-50 text-blue-600'
                }`}
              >
                {n.readAt ? 'خوانده شده' : 'خوانده نشده'}
              </span>
            ),
          },
          {
            key: 'createdAt',
            header: 'تاریخ',
            sortable: true,
            render: (n: AdminNotification) =>
              new Date(n.createdAt).toLocaleString('fa-IR'),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (n: AdminNotification) => (
              <button
                onClick={() => setDeletingId(n.id)}
                className="px-3 py-1 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                حذف
              </button>
            ),
          },
        ]}
        data={items}
        keyExtractor={(n) => n.id}
        searchPlaceholder="جستجو در عنوان..."
        searchKeys={['title', 'body']}
        loading={loading}
        emptyMessage="اعلانی یافت نشد"
      />

      <ConfirmModal
        open={!!deletingId}
        title="حذف اعلان"
        message="آیا از حذف این اعلان اطمینان دارید؟"
        confirmLabel="حذف"
        variant="danger"
        onConfirm={() => deletingId && handleDelete(deletingId)}
        onCancel={() => setDeletingId(null)}
      />

      {showBroadcast && (
        <div className="fixed inset-0 z-30 bg-black/40 flex items-center justify-center p-4">
          <div className="card w-full max-w-lg p-6">
            <h2 className="text-lg font-bold text-text-primary mb-4">ارسال اعلان همگانی</h2>
            <form onSubmit={handleBroadcast} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  شناسه کاربران (با کاما یا فاصله جدا کنید)
                </label>
                <textarea
                  value={form.userIds}
                  onChange={(e) => setForm({ ...form, userIds: e.target.value })}
                  className="input-field min-h-[60px] font-mono text-xs"
                  placeholder="uuid-1, uuid-2, uuid-3"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">نوع</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input-field"
                >
                  <option value="system">سیستمی</option>
                  <option value="announcement">اطلاعیه</option>
                  <option value="promotion">تبلیغاتی</option>
                  <option value="alert">هشدار</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">عنوان</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                  placeholder="مثلاً: «فروش ویژه پایان هفته»"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">متن</label>
                <textarea
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="input-field min-h-[100px]"
                  placeholder="متن کامل اعلان"
                />
              </div>
              <div className="flex items-center gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcast(false)}
                  className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-gray-50 rounded-lg transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary btn-sm flex items-center gap-2 disabled:opacity-50"
                >
                  {sending ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  ارسال
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
