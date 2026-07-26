'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface User {
  id: string;
  name: string;
  phone: string;
  roles: string[];
  status: 'active' | 'banned';
  totalRequests: number;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [banTarget, setBanTarget] = useState<User | null>(null);
  const [banAction, setBanAction] = useState<'ban' | 'unban' | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    try {
      const res = await api.get<User[]>('/users');
      setUsers(res.data);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleBan(user: User) {
    setActionLoading(true);
    try {
      await api.post(`/users/${user.id}/ban`);
      toast.success(`کاربر ${user.name} مسدود شد`);
      setBanTarget(null);
      setBanAction(null);
      fetchUsers();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در مسدود کردن کاربر');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUnban(user: User) {
    setActionLoading(true);
    try {
      await api.post(`/users/${user.id}/unban`);
      toast.success(`کاربر ${user.name} رفع مسدود شد`);
      setBanTarget(null);
      setBanAction(null);
      fetchUsers();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در رفع مسدودیت');
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">کاربران</h1>
        <p className="text-text-hint text-sm mt-1">مدیریت کاربران سامانه همیار</p>
      </div>

      <DataTable
        columns={[
          { key: 'name', header: 'نام', sortable: true },
          { key: 'phone', header: 'شماره تماس', sortable: true },
          {
            key: 'roles',
            header: 'نقش‌ها',
            render: (item: User) => (
              <div className="flex gap-1 flex-wrap">
                {item.roles.map((role) => (
                  <span
                    key={role}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      role === 'customer'
                        ? 'bg-blue-50 text-blue-600'
                        : role === 'ambassador'
                        ? 'bg-green-50 text-green-600'
                        : role === 'admin'
                        ? 'bg-purple-50 text-purple-600'
                        : 'bg-gray-50 text-gray-600'
                    }`}
                  >
                    {role === 'customer' ? 'مشتری' : role === 'ambassador' ? 'سفیر' : role === 'admin' ? 'مدیر' : role}
                  </span>
                ))}
              </div>
            ),
          },
          {
            key: 'status',
            header: 'وضعیت',
            render: (item: User) => (
              <StatusBadge status={item.status === 'banned' ? 'banned' : 'approved'} />
            ),
          },
          {
            key: 'totalRequests',
            header: 'تعداد درخواست',
            sortable: true,
          },
          {
            key: 'createdAt',
            header: 'تاریخ ثبت‌نام',
            sortable: true,
            render: (item: User) => new Date(item.createdAt).toLocaleDateString('fa-IR'),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (item: User) => (
              item.status === 'banned' ? (
                <button
                  onClick={() => { setBanTarget(item); setBanAction('unban'); }}
                  className="px-3 py-1 text-xs font-medium bg-accent text-white rounded-lg hover:bg-accent-500 transition-colors"
                >
                  رفع مسدودیت
                </button>
              ) : (
                <button
                  onClick={() => { setBanTarget(item); setBanAction('ban'); }}
                  className="px-3 py-1 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  مسدود
                </button>
              )
            ),
          },
        ]}
        data={users}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجو با شماره تماس..."
        searchKeys={['phone', 'name']}
        loading={loading}
        emptyMessage="کاربری یافت نشد"
      />

      <ConfirmModal
        open={!!banTarget}
        title={banAction === 'ban' ? 'مسدود کردن کاربر' : 'رفع مسدودیت کاربر'}
        message={
          banAction === 'ban'
            ? `آیا از مسدود کردن "${banTarget?.name}" اطمینان دارید؟ این کاربر نمی‌تواند وارد سامانه شود.`
            : `آیا از رفع مسدودیت "${banTarget?.name}" اطمینان دارید؟`
        }
        confirmLabel={banAction === 'ban' ? 'مسدود' : 'رفع مسدودیت'}
        variant={banAction === 'ban' ? 'danger' : 'info'}
        loading={actionLoading}
        onConfirm={() => {
          if (!banTarget) return;
          if (banAction === 'ban') handleBan(banTarget);
          else handleUnban(banTarget);
        }}
        onCancel={() => { setBanTarget(null); setBanAction(null); }}
      />
    </div>
  );
}
