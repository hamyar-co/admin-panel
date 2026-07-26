'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface HealthData {
  status: 'ok' | 'degraded' | 'error';
  version?: string;
  apiVersion?: string;
  pid?: number;
  uptime?: number;
  timestamp: string;
  services: {
    postgres?: { ok: boolean; latencyMs?: number; error?: string };
    redis?: { ok: boolean; latencyMs?: number; error?: string };
    rabbitmq?: { ok: boolean; latencyMs?: number; error?: string };
  };
}

export default function HealthPage() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  useEffect(() => {
    fetchHealth();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchHealth(false);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  async function fetchHealth(showLoading = true) {
    if (showLoading) setLoading(true);
    try {
      const res = await api.get<HealthData>('/health');
      setData(res.data);
      setLastRefreshed(new Date());
    } catch {
      // Fail fallback
      setData(null);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  function formatUptime(seconds?: number): string {
    if (!seconds) return '—';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) return `${hrs} ساعت و ${mins} دقیقه`;
    if (mins > 0) return `${mins} دقیقه و ${secs} ثانیه`;
    return `${secs} ثانیه`;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">سلامت سیستم</h1>
          <p className="text-text-hint text-sm mt-1">پایش زنده سرویس‌ها و دیتابیس‌های پلتفرم همیار</p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-text-secondary bg-white px-3 py-2 rounded-xl border border-gray-200">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            <span>بروزرسانی خودکار (۵ ثانیه)</span>
          </label>

          <button
            onClick={() => fetchHealth(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white font-medium text-sm rounded-xl hover:bg-primary-dark transition-all shadow-sm"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>بروزرسانی</span>
          </button>
        </div>
      </div>

      {/* Global Status Banner */}
      {data && (
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          data.status === 'ok'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : data.status === 'degraded'
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-red-50 border-red-200 text-red-900'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-full animate-ping ${
              data.status === 'ok' ? 'bg-emerald-500' : data.status === 'degraded' ? 'bg-amber-500' : 'bg-red-500'
            }`} />
            <div>
              <h2 className="font-bold text-base">
                {data.status === 'ok' ? 'تمامی سرویس‌ها فعال و پایدار هستند' : data.status === 'degraded' ? 'اختلال جزئی در برخی سرویس‌ها' : 'خطا در شبکه یا سرویس‌ها'}
              </h2>
              <p className="text-xs opacity-80 mt-0.5">
                آخرین بروزرسانی: {lastRefreshed.toLocaleTimeString('fa-IR')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            {data.version && <span>نسخه: v{data.version}</span>}
            {data.pid && <span>PID: {data.pid}</span>}
            <span>زمان کارکرد: {formatUptime(data.uptime)}</span>
          </div>
        </div>
      )}

      {/* Service Health Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Postgres Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                🐘
              </div>
              <div>
                <h3 className="font-bold text-text-primary text-base">PostgreSQL</h3>
                <p className="text-xs text-text-hint">دیتابیس اصلی سیستم</p>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              data?.services?.postgres?.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            }`}>
              {data?.services?.postgres?.ok ? 'فعال' : 'قطع'}
            </span>
          </div>

          <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-sm">
            <span className="text-text-hint">تاخیر پاسخ (Latency):</span>
            <span className="font-mono font-bold text-text-primary">
              {data?.services?.postgres?.latencyMs !== undefined ? `${data.services.postgres.latencyMs} ms` : '—'}
            </span>
          </div>
        </div>

        {/* Redis Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-lg">
                ⚡️
              </div>
              <div>
                <h3 className="font-bold text-text-primary text-base">Redis</h3>
                <p className="text-xs text-text-hint">کَش و مدیریت جلسات</p>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              data?.services?.redis?.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            }`}>
              {data?.services?.redis?.ok ? 'فعال' : 'قطع'}
            </span>
          </div>

          <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-sm">
            <span className="text-text-hint">تاخیر پاسخ (Latency):</span>
            <span className="font-mono font-bold text-text-primary">
              {data?.services?.redis?.latencyMs !== undefined ? `${data.services.redis.latencyMs} ms` : '—'}
            </span>
          </div>
        </div>

        {/* RabbitMQ Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-lg">
                🐇
              </div>
              <div>
                <h3 className="font-bold text-text-primary text-base">RabbitMQ</h3>
                <p className="text-xs text-text-hint">صف پیام‌ها و رویدادها</p>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              data?.services?.rabbitmq?.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            }`}>
              {data?.services?.rabbitmq?.ok ? 'فعال' : 'قطع'}
            </span>
          </div>

          <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-sm">
            <span className="text-text-hint">تاخیر پاسخ (Latency):</span>
            <span className="font-mono font-bold text-text-primary">
              {data?.services?.rabbitmq?.latencyMs !== undefined ? `${data.services.rabbitmq.latencyMs} ms` : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
