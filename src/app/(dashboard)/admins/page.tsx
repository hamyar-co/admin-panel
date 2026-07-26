'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  roles: string[];
  status: 'active' | 'banned';
  createdAt: string;
}

const ROLE_OPTIONS = [
  { value: 'admin', label: 'مدیر' },
  { value: 'super_admin', label: 'مدیر ارشد' },
];

export default function AdminsPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ phone: '', name: '', role: 'admin' });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchAdmins();
  }, []);

  async function fetchAdmins() {
    setLoading(true);
    try {
      const res = await api.get<AdminUser[]>('/users', { role: 'admin', limit: 100 });
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.phone.trim() || !form.name.trim()) {
      toast.error('نام و شماره تلفن را وارد کنید');
      return;
    }
    setCreating(true);
    try {
      await api.post('/users', {
        phone: form.phone.trim(),
        name: form.name.trim(),
        roles: [form.role],
      });
      toast.success('مدیر جدید ایجاد شد');
      setShowCreate(false);
      setForm({ phone: '', name: '', role: 'admin' });
      fetchAdmins();
    } catch (err) {
      toast.error((err as Error).message || 'خطا در ایجاد مدیر');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/users/${id}`);
      toast.success('مدیر حذف شد');
      setDeletingId(null);
      fetchAdmins();
    } catch (err) {
      toast.error((err as Error).message || 'خطا در حذف');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">مدیران</h1>
          <p className="text-text-hint text-sm mt-1">مدیریت دسترسی‌های ادمین</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          افزودن مدیر
        </button>
      </div>

      <DataTable
        columns={[
          { key: 'name', header: 'نام', sortable: true },
          { key: 'phone', header: 'شماره تماس', sortable: true },
          {
            key: 'roles',
            header: 'نقش',
            render: (u: AdminUser) => (
              <div className="flex gap-1 flex-wrap">
                {u.roles.map((role) => (
                  <span
                    key={role}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      role === 'super_admin'
                        ? 'bg-purple-50 text-purple-600'
                        : 'bg-blue-50 text-blue-600'
                    }`}
                  >
                    {role === 'super_admin' ? 'مدیر ارشد' : role === 'admin' ? 'مدیر' : role}
                  </span>
                ))}
              </div>
            ),
          },
          {
            key: 'status',
            header: 'وضعیت',
            render: (u: AdminUser) => (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                  u.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}
              >
                {u.status === 'active' ? 'فعال' : 'مسدود'}
              </span>
            ),
          },
          {
            key: 'createdAt',
            header: 'تاریخ ایجاد',
            sortable: true,
            render: (u: AdminUser) => new Date(u.createdAt).toLocaleDateString('fa-IR'),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (u: AdminUser) => (
              <button
                onClick={() => setDeletingId(u.id)}
                className="px-3 py-1 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                حذف دسترسی
              </button>
            ),
          },
        ]}
        data={items}
        keyExtractor={(u) => u.id}
        searchPlaceholder="جستجو با نام یا شماره..."
        searchKeys={['name', 'phone']}
        loading={loading}
        emptyMessage="مدیری یافت نشد"
      />

      <ConfirmModal
        open={!!deletingId}
        title="حذف دسترسی مدیر"
        message="با حذف، نقش مدیر از این کاربر گرفته می‌شود. خود حساب کاربری حذف نمی‌شود."
        confirmLabel="حذف دسترسی"
        variant="danger"
        onConfirm={() => deletingId && handleDelete(deletingId)}
        onCancel={() => setDeletingId(null)}
      />

      {showCreate && (
        <div className="fixed inset-0 z-30 bg-black/40 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-text-primary mb-4">افزودن مدیر جدید</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">نام</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                  placeholder="نام کامل"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">شماره تلفن</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field font-mono"
                  placeholder="09121234567"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">نقش</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="input-field"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-gray-50 rounded-lg transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="btn-primary btn-sm flex items-center gap-2 disabled:opacity-50"
                >
                  {creating ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  ایجاد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
