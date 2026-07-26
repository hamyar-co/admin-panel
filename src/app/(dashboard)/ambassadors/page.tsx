'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface Ambassador {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  status: 'pending' | 'approved' | 'rejected';
  totalJobs: number;
  rating: number;
  createdAt: string;
}

const statusFilters = [
  { value: '', label: 'همه' },
  { value: 'approved', label: 'تأیید شده' },
  { value: 'pending', label: 'در انتظار تأیید' },
  { value: 'rejected', label: 'رد شده' },
];

export default function AmbassadorsPage() {
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionTarget, setActionTarget] = useState<Ambassador | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);

  useEffect(() => {
    fetchAmbassadors();
  }, [statusFilter]);

  async function fetchAmbassadors() {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get<Ambassador[]>('/ambassadors', params);
      setAmbassadors(res.data);
    } catch {
      setAmbassadors([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(ambassador: Ambassador) {
    try {
      await api.post(`/ambassadors/${ambassador.id}/approve`);
      toast.success(`سفیر ${ambassador.name} تأیید شد`);
      setActionTarget(null);
      fetchAmbassadors();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در تأیید سفیر');
    }
  }

  async function handleReject(ambassador: Ambassador) {
    try {
      await api.post(`/ambassadors/${ambassador.id}/reject`, { reason: '' });
      toast.success(`سفیر ${ambassador.name} رد شد`);
      setActionTarget(null);
      fetchAmbassadors();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در رد سفیر');
    }
  }

  const filtered = statusFilter
    ? ambassadors.filter((a) => a.status === statusFilter)
    : ambassadors;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">سفیران</h1>
          <p className="text-text-hint text-sm mt-1">مدیریت سفیران همیار</p>
        </div>
        <Link
          href="/ambassadors/pending"
          className="btn-primary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          تأیید سفیران جدید
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === f.value
                ? 'bg-primary text-white'
                : 'bg-white text-text-secondary border border-gray-200 hover:bg-brand-neutral'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={[
          { key: 'name', header: 'نام', sortable: true },
          { key: 'phone', header: 'شماره تماس' },
          {
            key: 'status',
            header: 'وضعیت',
            render: (item: Ambassador) => <StatusBadge status={item.status} />,
          },
          {
            key: 'totalJobs',
            header: 'مأموریت‌ها',
            sortable: true,
            render: (item: Ambassador) => item.totalJobs.toLocaleString('fa-IR'),
          },
          {
            key: 'rating',
            header: 'امتیاز',
            sortable: true,
            render: (item: Ambassador) => (
              <span className="flex items-center gap-1">
                {item.rating.toFixed(1)}
                <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </span>
            ),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (item: Ambassador) => (
              <div className="flex gap-2">
                {item.status === 'pending' && (
                  <>
                    <button
                      onClick={() => { setActionTarget(item); setActionType('approve'); }}
                      className="px-3 py-1 text-xs font-medium bg-accent text-white rounded-lg hover:bg-accent-500 transition-colors"
                    >
                      تأیید
                    </button>
                    <button
                      onClick={() => { setActionTarget(item); setActionType('reject'); }}
                      className="px-3 py-1 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      رد
                    </button>
                  </>
                )}
                {item.status === 'approved' && (
                  <span className="text-xs text-text-hint">—</span>
                )}
                {item.status === 'rejected' && (
                  <button
                    onClick={() => { setActionTarget(item); setActionType('approve'); }}
                    className="px-3 py-1 text-xs font-medium bg-accent text-white rounded-lg hover:bg-accent-500 transition-colors"
                  >
                    تأیید مجدد
                  </button>
                )}
              </div>
            ),
          },
        ]}
        data={filtered}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجوی سفیران..."
        searchKeys={['name', 'phone', 'nationalId']}
        loading={loading}
        emptyMessage="سفیری یافت نشد"
      />

      <ConfirmModal
        open={!!actionTarget}
        title={actionType === 'approve' ? 'تأیید سفیر' : 'رد سفیر'}
        message={
          actionType === 'approve'
            ? `آیا از تأیید سفیر "${actionTarget?.name}" اطمینان دارید؟`
            : `آیا از رد سفیر "${actionTarget?.name}" اطمینان دارید؟`
        }
        confirmLabel={actionType === 'approve' ? 'تأیید' : 'رد'}
        variant={actionType === 'approve' ? 'info' : 'danger'}
        onConfirm={() => {
          if (!actionTarget) return;
          if (actionType === 'approve') handleApprove(actionTarget);
          else handleReject(actionTarget);
        }}
        onCancel={() => setActionTarget(null)}
      />
    </div>
  );
}
