'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface DisputeRequest {
  id: string;
  title: string;
  customer: { name: string; phone: string };
  ambassador: { name: string; phone: string };
  status: string;
  finalPrice: number;
  disputedAt: string;
  disputeReason: string;
}

export default function DisputesPage() {
  const [disputes, setDisputes] = useState<DisputeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionTarget, setActionTarget] = useState<DisputeRequest | null>(null);
  const [actionType, setActionType] = useState<'resolve_customer' | 'resolve_ambassador' | 'cancel' | null>(null);
  const [confirmStep, setConfirmStep] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDisputes();
  }, []);

  async function fetchDisputes() {
    setLoading(true);
    try {
      const res = await api.get<DisputeRequest[]>('/requests/disputes');
      setDisputes(res.data);
    } catch {
      setDisputes([]);
    } finally {
      setLoading(false);
    }
  }

  function openAction(target: DisputeRequest, type: typeof actionType) {
    setActionTarget(target);
    setActionType(type);
    setConfirmStep(1);
  }

  function closeAction() {
    setActionTarget(null);
    setActionType(null);
    setConfirmStep(0);
  }

  async function executeAction() {
    if (!actionTarget || !actionType) return;
    setActionLoading(true);
    try {
      const endpoints: Record<string, string> = {
        resolve_customer: `/requests/${actionTarget.id}/resolve-customer`,
        resolve_ambassador: `/requests/${actionTarget.id}/resolve-ambassador`,
        cancel: `/requests/${actionTarget.id}/cancel-dispute`,
      };
      await api.post(endpoints[actionType]);
      const messages: Record<string, string> = {
        resolve_customer: 'اختلاف به نفع مشتری حل شد',
        resolve_ambassador: 'اختلاف به نفع سفیر حل شد',
        cancel: 'درخواست لغو و وجه برگشت داده شد',
      };
      toast.success(messages[actionType]);
      closeAction();
      fetchDisputes();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در انجام عملیات');
    } finally {
      setActionLoading(false);
    }
  }

  const actionConfig = {
    resolve_customer: {
      title: 'حل اختلاف به نفع مشتری',
      message: 'با این اقدام وجه از امانت به کیف پول مشتری برگشت داده می‌شود. این عملیات قابل بازگشت نیست.',
      confirmLabels: ['دریافت‌ها را فهمیدم', 'تأیید نهایی: آزادسازی وجه'],
      variant: 'warning' as const,
    },
    resolve_ambassador: {
      title: 'حل اختلاف به نفع سفیر',
      message: 'با این اقدام وجه از امانت به حساب سفیر واریز می‌شود. این عملیات قابل بازگشت نیست.',
      confirmLabels: ['دریافت‌ها را فهمیدم', 'تأیید نهایی: پرداخت به سفیر'],
      variant: 'warning' as const,
    },
    cancel: {
      title: 'لغو درخواست و برگشت وجه',
      message: 'با این اقدام درخواست لغو و وجه به مشتری برگشت داده می‌شود. این عملیات قابل بازگشت نیست.',
      confirmLabels: ['دریافت‌ها را فهمیدم', 'تأیید نهایی: برگشت وجه'],
      variant: 'danger' as const,
    },
  };

  const config = actionType ? actionConfig[actionType] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">اختلافات</h1>
        <p className="text-text-hint text-sm mt-1">
          رسیدگی به درخواست‌های دارای اختلاف — {disputes.length} مورد
        </p>
      </div>

      {disputes.length > 0 && (
        <div className="card p-4 bg-yellow-50 border border-yellow-200">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-yellow-800">توجه: عملیات مالی</p>
              <p className="text-xs text-yellow-700 mt-1">
                هرگونه آزادسازی یا برگشت وجه غیرقابل بازگشت است. لطفاً پیش از تأیید نهایی مدارک را بررسی کنید.
              </p>
            </div>
          </div>
        </div>
      )}

      <DataTable
        columns={[
          { key: 'title', header: 'عنوان', sortable: true },
          {
            key: 'customer',
            header: 'مشتری',
            render: (item: DisputeRequest) => (
              <div>
                <p className="font-medium">{item.customer.name}</p>
                <p className="text-xs text-text-hint">{item.customer.phone}</p>
              </div>
            ),
          },
          {
            key: 'ambassador',
            header: 'سفیر',
            render: (item: DisputeRequest) => (
              <div>
                <p className="font-medium">{item.ambassador.name}</p>
                <p className="text-xs text-text-hint">{item.ambassador.phone}</p>
              </div>
            ),
          },
          {
            key: 'finalPrice',
            header: 'مبلغ',
            render: (item: DisputeRequest) =>
              `${Number(item.finalPrice).toLocaleString('fa-IR')} تومان`,
          },
          {
            key: 'disputeReason',
            header: 'دلیل اختلاف',
            render: (item: DisputeRequest) => (
              <span className="text-sm text-text-secondary max-w-[200px] inline-block truncate" title={item.disputeReason}>
                {item.disputeReason || '—'}
              </span>
            ),
          },
          {
            key: 'disputedAt',
            header: 'تاریخ',
            render: (item: DisputeRequest) =>
              new Date(item.disputedAt).toLocaleDateString('fa-IR'),
          },
          {
            key: 'actions',
            header: 'عملیات',
            render: (item: DisputeRequest) => (
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => openAction(item, 'resolve_customer')}
                  className="px-2.5 py-1 text-[11px] font-medium bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  به نفع مشتری
                </button>
                <button
                  onClick={() => openAction(item, 'resolve_ambassador')}
                  className="px-2.5 py-1 text-[11px] font-medium bg-accent text-white rounded-lg hover:bg-accent-500 transition-colors"
                >
                  به نفع سفیر
                </button>
                <button
                  onClick={() => openAction(item, 'cancel')}
                  className="px-2.5 py-1 text-[11px] font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  لغو و برگشت
                </button>
              </div>
            ),
          },
        ]}
        data={disputes}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجوی اختلاف..."
        searchKeys={['title', 'customer.name', 'ambassador.name']}
        loading={loading}
        emptyMessage="هیچ اختلافی یافت نشد"
      />

      <ConfirmModal
        open={confirmStep === 1 && !!actionTarget}
        title={config?.title || ''}
        message={config?.message || ''}
        confirmLabel={config?.confirmLabels[0] || 'تأیید'}
        variant={config?.variant || 'danger'}
        loading={actionLoading}
        onConfirm={() => setConfirmStep(2)}
        onCancel={closeAction}
      />

      <ConfirmModal
        open={confirmStep === 2 && !!actionTarget}
        title={`تأیید نهایی — ${config?.title}`}
        message="این عملیات مالی غیرقابل بازگشت است. آیا اطمینان کامل دارید؟"
        confirmLabel={config?.confirmLabels[1] || 'تأیید نهایی'}
        variant={config?.variant || 'danger'}
        loading={actionLoading}
        onConfirm={executeAction}
        onCancel={() => setConfirmStep(1)}
      />
    </div>
  );
}
