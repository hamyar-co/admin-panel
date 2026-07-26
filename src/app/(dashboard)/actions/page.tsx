'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import StatsCard from '@/components/StatsCard';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';

interface AdminActionItem {
  id: string;
  adminId: string | null;
  adminName: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  method: string;
  path: string;
  statusCode: number;
  ip?: string;
  userAgent?: string;
  details?: Record<string, any>;
  createdAt: string;
}

interface ActionsStats {
  totalToday: number;
  activeAdminsCount: number;
  targetTypeBreakdown: Record<string, number>;
  recentActions: AdminActionItem[];
}

interface ActionsResponse {
  data: AdminActionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const TARGET_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  users: { label: 'کاربران', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  ambassadors: { label: 'سفیران', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  requests: { label: 'درخواست‌ها', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  payments: { label: 'پرداخت‌ها', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  cms: { label: 'محتوا', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  notifications: { label: 'اعلان‌ها', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  auth: { label: 'احراز هویت', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  general: { label: 'عمومی', color: 'bg-gray-100 text-gray-700 border-gray-200' },
};

function formatPersianDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export default function AdminActionsPage() {
  const [loading, setLoading] = useState(true);
  const [actions, setActions] = useState<AdminActionItem[]>([]);
  const [stats, setStats] = useState<ActionsStats | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [targetType, setTargetType] = useState('all');
  const [method, setMethod] = useState('all');
  const [selectedAction, setSelectedAction] = useState<AdminActionItem | null>(null);

  const fetchActions = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit: 15 };
      if (search) params.search = search;
      if (targetType !== 'all') params.targetType = targetType;
      if (method !== 'all') params.method = method;

      const [res, statsRes] = await Promise.allSettled([
        api.get<ActionsResponse>('/actions', params),
        api.get<ActionsStats>('/actions/stats'),
      ]);

      if (res.status === 'fulfilled' && res.value.data) {
        const data = res.value.data;
        setActions(data.data || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
      } else {
        setActions([]);
      }

      if (statsRes.status === 'fulfilled' && statsRes.value.data) {
        setStats(statsRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load actions', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, targetType, method]);

  useEffect(() => {
    fetchActions();
  }, [fetchActions]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchActions();
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">اقدامات مدیران</h1>
          <p className="text-text-hint text-sm mt-1">
            ثبت و بررسي تمامی فعالیت‌ها، تغییرات و عملیات صورت‌گرفته در پنل مدیریت
          </p>
        </div>
        <button
          onClick={fetchActions}
          disabled={loading}
          className="btn-primary btn-sm flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
        >
          <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          به‌روزرسانی
        </button>
      </div>

      {/* ── Stats Summary Cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="اقدامات امروز"
          value={loading ? '...' : (stats?.totalToday ?? 0).toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatsCard
          title="مدیران فعال امروز"
          value={loading ? '...' : (stats?.activeAdminsCount ?? 0).toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          }
        />
        <StatsCard
          title="تغییرات کاربران/سفیران"
          value={
            loading
              ? '...'
              : ((stats?.targetTypeBreakdown?.users || 0) + (stats?.targetTypeBreakdown?.ambassadors || 0)).toLocaleString('fa-IR')
          }
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatsCard
          title="کل کلیدهای ثبت‌شده"
          value={loading ? '...' : totalCount.toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
        />
      </div>

      {/* ── Filters & Search Bar ────────────────────────────────────────── */}
      <div className="card">
        <div className="p-4 flex flex-col md:flex-row items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex items-center gap-2">
            <div className="relative flex-1">
              <svg className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو در عنوان اقدام، نام مدیر، یا مسیر..."
                className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <button type="submit" className="btn-primary text-xs py-2.5 px-4 rounded-xl shrink-0">
              جستجو
            </button>
          </form>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Target Type Filter */}
            <select
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-primary text-text-primary"
            >
              <option value="all">همه بخش‌ها</option>
              <option value="users">کاربران</option>
              <option value="ambassadors">سفیران</option>
              <option value="requests">درخواست‌ها</option>
              <option value="payments">پرداخت‌ها</option>
              <option value="cms">محتوا (CMS)</option>
              <option value="notifications">اعلان‌ها</option>
              <option value="auth">احراز هویت</option>
              <option value="general">عمومی</option>
            </select>

            {/* Method Filter */}
            <select
              value={method}
              onChange={(e) => {
                setMethod(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-primary text-text-primary"
            >
              <option value="all">همه متدها</option>
              <option value="POST">POST (ایجاد)</option>
              <option value="PUT">PUT (ویرایش کامل)</option>
              <option value="PATCH">PATCH (ویرایش جزئی)</option>
              <option value="DELETE">DELETE (حذف)</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Actions Table ───────────────────────────────────────────────── */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : actions.length === 0 ? (
            <div className="p-12 text-center text-text-hint">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-base font-medium">هیچ اقدامی ثبت نشده است</p>
              <p className="text-xs mt-1">با تغییر فیلترها یا ایجاد تغییرات در پنل مدیریت، اقدامات در اینجا به نمایش درمی‌آیند.</p>
            </div>
          ) : (
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60 text-xs font-semibold text-text-hint">
                  <th className="px-6 py-3.5">زمان ثبت</th>
                  <th className="px-6 py-3.5">مدیر</th>
                  <th className="px-6 py-3.5">عنوان اقدام</th>
                  <th className="px-6 py-3.5">بخش هدف</th>
                  <th className="px-6 py-3.5">متد / مسیر</th>
                  <th className="px-6 py-3.5">وضعیت</th>
                  <th className="px-6 py-3.5 text-center">جزئیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm">
                {actions.map((act) => {
                  const targetInfo = TARGET_TYPE_LABELS[act.targetType] || TARGET_TYPE_LABELS.general;
                  const isSuccess = act.statusCode >= 200 && act.statusCode < 400;

                  let methodBadgeColor = 'bg-gray-100 text-gray-700';
                  if (act.method === 'POST') methodBadgeColor = 'bg-emerald-100 text-emerald-800';
                  if (act.method === 'PUT' || act.method === 'PATCH') methodBadgeColor = 'bg-blue-100 text-blue-800';
                  if (act.method === 'DELETE') methodBadgeColor = 'bg-red-100 text-red-800';

                  return (
                    <tr key={act.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-text-secondary dir-ltr text-right">
                        {formatPersianDate(act.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-primary-100 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {act.adminName.charAt(0)}
                          </div>
                          <span className="font-medium text-text-primary text-sm">{act.adminName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-text-primary max-w-xs truncate">
                        {act.action}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${targetInfo.color}`}>
                          {targetInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-text-secondary dir-ltr text-right">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[11px] font-bold mr-1.5 ${methodBadgeColor}`}>
                          {act.method}
                        </span>
                        {act.path}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            isSuccess ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isSuccess ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          {act.statusCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => setSelectedAction(act)}
                          className="px-3 py-1 bg-brand-light text-primary hover:bg-primary-100 rounded-lg text-xs font-medium transition-colors"
                        >
                          مشاهده
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm">
            <span className="text-text-hint text-xs">
              صفحه {page.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')} ({totalCount.toLocaleString('fa-IR')} مورد)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs disabled:opacity-40 hover:bg-gray-50"
              >
                قبلی
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs disabled:opacity-40 hover:bg-gray-50"
              >
                بعدی
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Detail Modal ───────────────────────────────────────────────── */}
      {selectedAction && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 text-primary rounded-xl flex items-center justify-center font-bold">
                  {selectedAction.adminName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-text-primary text-base">{selectedAction.action}</h3>
                  <p className="text-xs text-text-hint mt-0.5 dir-ltr text-right">
                    {formatPersianDate(selectedAction.createdAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAction(null)}
                className="w-8 h-8 text-gray-400 hover:text-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <span className="text-xs text-text-hint block mb-1">مدیر انجام‌دهنده:</span>
                  <span className="font-medium text-text-primary">{selectedAction.adminName}</span>
                </div>
                <div>
                  <span className="text-xs text-text-hint block mb-1">بخش هدف:</span>
                  <span className="font-medium text-text-primary">
                    {TARGET_TYPE_LABELS[selectedAction.targetType]?.label || selectedAction.targetType}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-hint block mb-1">متد و مسیر:</span>
                  <span className="font-mono text-xs text-text-secondary dir-ltr block text-right">
                    {selectedAction.method} {selectedAction.path}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-hint block mb-1">کد وضعیت پاسخ:</span>
                  <span className={`font-medium text-xs ${selectedAction.statusCode < 400 ? 'text-emerald-600' : 'text-red-600'}`}>
                    HTTP {selectedAction.statusCode}
                  </span>
                </div>
                {selectedAction.ip && (
                  <div>
                    <span className="text-xs text-text-hint block mb-1">آدرس IP:</span>
                    <span className="font-mono text-xs text-text-secondary dir-ltr block text-right">
                      {selectedAction.ip}
                    </span>
                  </div>
                )}
                {selectedAction.targetId && (
                  <div>
                    <span className="text-xs text-text-hint block mb-1">شناسه هدف:</span>
                    <span className="font-mono text-xs text-text-secondary dir-ltr block text-right">
                      {selectedAction.targetId}
                    </span>
                  </div>
                )}
              </div>

              {selectedAction.details && (
                <div>
                  <span className="text-xs font-semibold text-text-primary block mb-2">جزئیات و بدنه درخواست:</span>
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono dir-ltr overflow-x-auto max-h-60 leading-relaxed shadow-inner">
                    {JSON.stringify(selectedAction.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 flex justify-end bg-gray-50/50">
              <button
                onClick={() => setSelectedAction(null)}
                className="btn-primary text-xs px-5 py-2 rounded-xl"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
