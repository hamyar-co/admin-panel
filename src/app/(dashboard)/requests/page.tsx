'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';

interface RequestItem {
  id: string;
  title: string;
  customer: { name: string; phone: string };
  ambassador: { name: string; phone: string } | null;
  status: string;
  category: string;
  budgetMin: number;
  finalPrice: number | null;
  city: string;
  createdAt: string;
  disputed: boolean;
}

const statusOptions = [
  { value: '', label: 'همه' },
  { value: 'open', label: 'باز' },
  { value: 'bidding', label: 'در انتظار پیشنهاد' },
  { value: 'in_progress', label: 'در حال انجام' },
  { value: 'pending_confirmation', label: 'در انتظار تأیید' },
  { value: 'completed', label: 'تکمیل شده' },
  { value: 'disputed', label: 'اختلاف' },
  { value: 'cancelled', label: 'لغو شده' },
];

export default function RequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null);

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  async function fetchRequests() {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get<RequestItem[]>('/requests', params);
      setRequests(res.data);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">درخواست‌ها</h1>
          <p className="text-text-hint text-sm mt-1">مدیریت تمام درخواست‌های سامانه</p>
        </div>
        <Link
          href="/requests/disputes"
          className="btn-secondary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          اختلافات
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === opt.value
                ? 'bg-primary text-white'
                : 'bg-white text-text-secondary border border-gray-200 hover:bg-brand-neutral'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={[
          { key: 'title', header: 'عنوان', sortable: true },
          {
            key: 'customer',
            header: 'مشتری',
            render: (item: RequestItem) => (
              <div>
                <p className="font-medium">{item.customer.name}</p>
                <p className="text-xs text-text-hint">{item.customer.phone}</p>
              </div>
            ),
          },
          {
            key: 'ambassador',
            header: 'سفیر',
            render: (item: RequestItem) => (
              item.ambassador ? (
                <div>
                  <p className="font-medium">{item.ambassador.name}</p>
                  <p className="text-xs text-text-hint">{item.ambassador.phone}</p>
                </div>
              ) : (
                <span className="text-text-hint">—</span>
              )
            ),
          },
          {
            key: 'status',
            header: 'وضعیت',
            render: (item: RequestItem) => (
              <div className="flex items-center gap-2">
                <StatusBadge status={item.status} />
                {item.disputed && (
                  <span className="px-1.5 py-0.5 bg-red-100 text-red-600 text-[10px] rounded font-medium">
                    اختلاف
                  </span>
                )}
              </div>
            ),
          },
          { key: 'category', header: 'دسته‌بندی' },
          {
            key: 'budgetMin',
            header: 'حداقل بودجه',
            sortable: true,
            render: (item: RequestItem) =>
              `${Number(item.budgetMin).toLocaleString('fa-IR')} تومان`,
          },
          {
            key: 'createdAt',
            header: 'تاریخ',
            sortable: true,
            render: (item: RequestItem) =>
              new Date(item.createdAt).toLocaleDateString('fa-IR'),
          },
          {
            key: 'actions',
            header: '',
            render: (item: RequestItem) => (
              <button
                onClick={() => setSelectedRequest(item)}
                className="text-primary hover:text-primary-600 text-sm font-medium"
              >
                جزئیات
              </button>
            ),
          },
        ]}
        data={requests}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجوی درخواست..."
        searchKeys={['title', 'customer.name', 'ambassador.name']}
        loading={loading}
        emptyMessage="درخواستی یافت نشد"
      />

      {/* Detail Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${selectedRequest ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedRequest(null)} />
        <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[80vh] overflow-y-auto">
          {selectedRequest && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-text-primary">جزئیات درخواست</h3>
                <button onClick={() => setSelectedRequest(null)} className="p-1 rounded-lg hover:bg-brand-neutral">
                  <svg className="w-6 h-6 text-text-hint" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xl font-bold text-text-primary">{selectedRequest.title}</h4>
                  <div className="mt-2">
                    <StatusBadge status={selectedRequest.status} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-brand-neutral rounded-lg p-3">
                    <p className="text-xs text-text-hint">مشتری</p>
                    <p className="text-sm font-medium mt-0.5">{selectedRequest.customer.name}</p>
                    <p className="text-xs text-text-hint mt-0.5">{selectedRequest.customer.phone}</p>
                  </div>
                  <div className="bg-brand-neutral rounded-lg p-3">
                    <p className="text-xs text-text-hint">سفیر</p>
                    {selectedRequest.ambassador ? (
                      <>
                        <p className="text-sm font-medium mt-0.5">{selectedRequest.ambassador.name}</p>
                        <p className="text-xs text-text-hint mt-0.5">{selectedRequest.ambassador.phone}</p>
                      </>
                    ) : (
                      <p className="text-sm text-text-hint mt-0.5">تعیین نشده</p>
                    )}
                  </div>
                  <div className="bg-brand-neutral rounded-lg p-3">
                    <p className="text-xs text-text-hint">دسته‌بندی</p>
                    <p className="text-sm font-medium mt-0.5">{selectedRequest.category}</p>
                  </div>
                  <div className="bg-brand-neutral rounded-lg p-3">
                    <p className="text-xs text-text-hint">شهر</p>
                    <p className="text-sm font-medium mt-0.5">{selectedRequest.city}</p>
                  </div>
                  <div className="bg-brand-neutral rounded-lg p-3">
                    <p className="text-xs text-text-hint">حداقل بودجه</p>
                    <p className="text-sm font-medium mt-0.5">
                      {Number(selectedRequest.budgetMin).toLocaleString('fa-IR')} تومان
                    </p>
                  </div>
                  {selectedRequest.finalPrice && (
                    <div className="bg-brand-neutral rounded-lg p-3">
                      <p className="text-xs text-text-hint">قیمت نهایی</p>
                      <p className="text-sm font-medium mt-0.5">
                        {Number(selectedRequest.finalPrice).toLocaleString('fa-IR')} تومان
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
