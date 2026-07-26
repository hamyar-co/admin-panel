'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';

interface AdminActionDetail {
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

export default function ActionDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [action, setAction] = useState<AdminActionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDetail() {
      if (!id) return;
      try {
        setLoading(true);
        const res = await api.get<AdminActionDetail>(`/actions/${id}`);
        setAction(res.data);
      } catch (err) {
        setError('خطا در دریافت اطلاعات اقدام');
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <div className="h-8 bg-gray-100 rounded w-1/4 animate-pulse" />
        <div className="h-64 bg-gray-100 rounded animate-pulse" />
      </div>
    );
  }

  if (error || !action) {
    return (
      <div className="card p-8 text-center space-y-4">
        <p className="text-red-600 font-medium">{error || 'اقدامی یافت نشد'}</p>
        <Link href="/actions" className="btn-primary text-xs px-4 py-2 inline-block">
          بازگشت به لیست اقدامات
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/actions" className="text-xs text-primary hover:underline mb-2 inline-block">
            ← بازگشت به لیست اقدامات
          </Link>
          <h1 className="text-2xl font-bold text-text-primary">{action.action}</h1>
          <p className="text-text-hint text-sm mt-1 dir-ltr text-right">
            {new Date(action.createdAt).toLocaleString('fa-IR')}
          </p>
        </div>
      </div>

      <div className="card p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-5 rounded-2xl border border-gray-100">
          <div>
            <span className="text-xs text-text-hint block mb-1">مدیر انجام‌دهنده:</span>
            <span className="font-semibold text-text-primary text-base">{action.adminName}</span>
          </div>
          <div>
            <span className="text-xs text-text-hint block mb-1">بخش هدف:</span>
            <span className="font-medium text-text-primary">{action.targetType}</span>
          </div>
          <div>
            <span className="text-xs text-text-hint block mb-1">متد و مسیر API:</span>
            <span className="font-mono text-sm text-text-secondary dir-ltr block text-right">
              {action.method} {action.path}
            </span>
          </div>
          <div>
            <span className="text-xs text-text-hint block mb-1">کد وضعیت پاسخ:</span>
            <span className={`font-semibold text-sm ${action.statusCode < 400 ? 'text-emerald-600' : 'text-red-600'}`}>
              HTTP {action.statusCode}
            </span>
          </div>
          {action.ip && (
            <div>
              <span className="text-xs text-text-hint block mb-1">آدرس IP:</span>
              <span className="font-mono text-sm text-text-secondary dir-ltr block text-right">{action.ip}</span>
            </div>
          )}
          {action.userAgent && (
            <div>
              <span className="text-xs text-text-hint block mb-1">مرورگر / کلاینت:</span>
              <span className="text-xs text-text-secondary dir-ltr block text-right truncate">{action.userAgent}</span>
            </div>
          )}
        </div>

        {action.details && (
          <div>
            <h3 className="font-bold text-text-primary mb-3">جزئیات و بدنه درخواست (JSON)</h3>
            <pre className="bg-slate-900 text-slate-100 p-5 rounded-2xl text-xs font-mono dir-ltr overflow-x-auto leading-relaxed shadow-lg">
              {JSON.stringify(action.details, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
