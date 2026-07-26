'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import StatsCard from '@/components/StatsCard';
import StatusBadge from '@/components/StatusBadge';
import ActivityLog from '@/components/ActivityLog';
import { api } from '@/lib/api';

// ── Types ─────────────────────────────────────────────────────────────────────

interface DashboardStats {
  totalUsers: number;
  activeAmbassadors: number;
  requestsToday: number;
  revenue: number;
  totalRequests?: number;
  completedRequests?: number;
}

interface RecentRequest {
  id: string;
  title: string;
  customer: { name: string; phone: string };
  ambassador: { name: string; phone: string } | null;
  status: string;
  budgetMin: number;
  finalPrice: number | null;
  createdAt: string;
}

interface ActivityEntry {
  id: string;
  action: string;
  target: string;
  targetType: string;
  adminName: string;
  createdAt: string;
}

// Weekday chart — fetched from analytics/dashboard; local fallback only
const CHART_FALLBACK = [
  { name: 'شنبه', requests: 0, signups: 0 },
  { name: 'یکشنبه', requests: 0, signups: 0 },
  { name: 'دوشنبه', requests: 0, signups: 0 },
  { name: 'سه‌شنبه', requests: 0, signups: 0 },
  { name: 'چهارشنبه', requests: 0, signups: 0 },
  { name: 'پنجشنبه', requests: 0, signups: 0 },
  { name: 'جمعه', requests: 0, signups: 0 },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeAmbassadors: 0,
    requestsToday: 0,
    revenue: 0,
  });
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [chartData, setChartData] = useState(CHART_FALLBACK);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all dashboard data in parallel
      const [statsRes, requestsRes, actionsRes] = await Promise.allSettled([
        api.get<DashboardStats>('/dashboard/stats'),
        api.get<RecentRequest[]>('/requests', { limit: 5, page: 1 }),
        api.get<{ data: any[] }>('/actions', { limit: 5, page: 1 }),
      ]);

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data);
      }

      if (requestsRes.status === 'fulfilled') {
        const data = requestsRes.value.data;
        setRecentRequests(Array.isArray(data) ? data : []);
      }

      if (actionsRes.status === 'fulfilled') {
        const rawData = actionsRes.value.data;
        const items = Array.isArray(rawData?.data) ? rawData.data : [];
        setActivities(
          items.map((act) => ({
            id: act.id,
            action: act.action,
            target: act.targetType || 'عمومی',
            targetType: act.targetType,
            adminName: act.adminName,
            createdAt: act.createdAt,
          })),
        );
      }
    } catch {
      // Silently degrade — zero state is shown
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <div className="space-y-6">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">داشبورد</h1>
          <p className="text-text-hint text-sm mt-1">خلاصه وضعیت سامانه همیار</p>
        </div>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="btn-primary btn-sm flex items-center gap-2 disabled:opacity-50"
        >
          <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          به‌روزرسانی
        </button>
      </div>

      {/* ── Stats ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="کاربران کل"
          value={loading ? '...' : stats.totalUsers.toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatsCard
          title="سفیران فعال"
          value={loading ? '...' : stats.activeAmbassadors.toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />
        <StatsCard
          title="درخواست‌های امروز"
          value={loading ? '...' : stats.requestsToday.toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatsCard
          title="درآمد (تومان)"
          value={loading ? '...' : stats.revenue.toLocaleString('fa-IR')}
          change=""
          changeType="up"
          loading={loading}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* ── Charts ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-text-primary">درخواست‌های روزانه</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6F4EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <Tooltip contentStyle={{ fontFamily: 'var(--font-vazirmatn)', borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="requests" fill="#166F4E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-text-primary">ثبت‌نام سفیران</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6F4EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <Tooltip contentStyle={{ fontFamily: 'var(--font-vazirmatn)', borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="signups" stroke="#22C55E" strokeWidth={2} dot={{ fill: '#22C55E' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Recent requests + Activity ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="font-bold text-text-primary">درخواست‌های اخیر</h3>
              <Link href="/requests" className="text-sm text-primary hover:text-primary-600 font-medium">
                مشاهده همه
              </Link>
            </div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : recentRequests.length === 0 ? (
                <p className="p-6 text-center text-text-hint text-sm">درخواستی یافت نشد</p>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      <th className="px-6 py-3 text-right text-xs font-medium text-text-hint">عنوان</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-text-hint">مشتری</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-text-hint">سفیر</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-text-hint">وضعیت</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-text-hint">مبلغ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-text-primary">{req.title}</td>
                        <td className="px-6 py-4 text-sm text-text-secondary">{req.customer?.name ?? '—'}</td>
                        <td className="px-6 py-4 text-sm text-text-secondary">{req.ambassador?.name ?? '—'}</td>
                        <td className="px-6 py-4"><StatusBadge status={req.status} size="sm" /></td>
                        <td className="px-6 py-4 text-sm text-text-secondary">
                          {(req.finalPrice ?? req.budgetMin ?? 0).toLocaleString('fa-IR')} تومان
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="font-bold text-text-primary">اقدامات اخیر مدیران</h3>
              <Link href="/actions" className="text-sm text-primary hover:text-primary-600 font-medium">
                مشاهده همه
              </Link>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <ActivityLog activities={activities.length > 0 ? activities : []} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick access ──────────────────────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <h3 className="font-bold text-text-primary">دسترسی سریع</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link href="/ambassadors/pending" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-brand-light hover:bg-primary-100 transition-colors">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium text-primary">تأیید سفیران</span>
            </Link>
            <Link href="/requests/disputes" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-red-50 hover:bg-red-100 transition-colors">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="text-sm font-medium text-red-500">رسیدگی به اختلافات</span>
            </Link>
            <Link href="/users" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors">
              <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197" />
              </svg>
              <span className="text-sm font-medium text-blue-500">مدیریت کاربران</span>
            </Link>
            <Link href="/analytics" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors">
              <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="text-sm font-medium text-purple-500">گزارشات</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
