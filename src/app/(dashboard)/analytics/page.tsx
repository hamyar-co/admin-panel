'use client';

import { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import toast from 'react-hot-toast';

const weeklyRevenue = [
  { name: 'شنبه', revenue: 1200000 },
  { name: 'یکشنبه', revenue: 1900000 },
  { name: 'دوشنبه', revenue: 1500000 },
  { name: 'سه‌شنبه', revenue: 2200000 },
  { name: 'چهارشنبه', revenue: 1800000 },
  { name: 'پنجشنبه', revenue: 2500000 },
  { name: 'جمعه', revenue: 800000 },
];

const monthlyRevenue = [
  { name: 'فروردین', revenue: 45000000 },
  { name: 'اردیبهشت', revenue: 52000000 },
  { name: 'خرداد', revenue: 48000000 },
  { name: 'تیر', revenue: 61000000 },
  { name: 'مرداد', revenue: 55000000 },
  { name: 'شهریور', revenue: 0 },
];

const userGrowth = [
  { name: 'فروردین', users: 450, ambassadors: 80 },
  { name: 'اردیبهشت', users: 680, ambassadors: 120 },
  { name: 'خرداد', users: 890, ambassadors: 160 },
  { name: 'تیر', users: 1100, ambassadors: 210 },
  { name: 'مرداد', users: 1350, ambassadors: 270 },
  { name: 'شهریور', users: 1520, ambassadors: 320 },
];

const categoryData = [
  { name: 'خرید روزانه', value: 35 },
  { name: 'پیک و تحویل', value: 25 },
  { name: 'خدمات اداری', value: 20 },
  { name: 'دارو و درمان', value: 12 },
  { name: 'سایر', value: 8 },
];

const COLORS = ['#166F4E', '#22C55E', '#0F3D2E', '#E6F4EC', '#6B8F78'];

type RevenuePeriod = 'daily' | 'weekly' | 'monthly';

function formatCurrency(value: number): string {
  return value.toLocaleString('fa-IR');
}

export default function AnalyticsPage() {
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>('weekly');

  const revenueData = revenuePeriod === 'monthly' ? monthlyRevenue : weeklyRevenue;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">تحلیل‌ها</h1>
        <p className="text-text-hint text-sm mt-1">گزارشات و آمار سامانه همیار</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="font-bold text-text-primary">درآمد</h3>
            <div className="flex gap-1">
              {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setRevenuePeriod(period)}
                  className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                    revenuePeriod === period
                      ? 'bg-primary text-white'
                      : 'text-text-secondary hover:bg-brand-neutral'
                  }`}
                >
                  {period === 'daily' ? 'روزانه' : period === 'weekly' ? 'هفتگی' : 'ماهانه'}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6F4EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B8F78' }} tickFormatter={formatCurrency} />
                <Tooltip
                  contentStyle={{
                    fontFamily: 'var(--font-vazirmatn)',
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${formatCurrency(value)} تومان`, 'درآمد']}
                />
                <Bar dataKey="revenue" fill="#166F4E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-text-primary">رشد کاربران</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6F4EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <Tooltip
                  contentStyle={{
                    fontFamily: 'var(--font-vazirmatn)',
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                />
                <Legend
                  formatter={(value: string) =>
                    value === 'users' ? 'کاربران' : 'سفیران'
                  }
                />
                <Line type="monotone" dataKey="users" stroke="#166F4E" strokeWidth={2} dot={{ fill: '#166F4E' }} />
                <Line type="monotone" dataKey="ambassadors" stroke="#22C55E" strokeWidth={2} dot={{ fill: '#22C55E' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-text-primary">توزیع دسته‌بندی درخواست‌ها</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  innerRadius={50}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontFamily: 'var(--font-vazirmatn)',
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${value}٪`, 'درصد']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-text-primary">رشد ثبت‌نام سفیران</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6F4EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B8F78' }} />
                <Tooltip
                  contentStyle={{
                    fontFamily: 'var(--font-vazirmatn)',
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                />
                <Bar dataKey="ambassadors" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h3 className="font-bold text-text-primary">خلاصه آمار</h3>
          <button
            onClick={() => {
              toast.success('گزارش در حال آماده‌سازی است');
            }}
            className="btn-secondary btn-sm flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            خروجی اکسل
          </button>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-xl bg-brand-light">
              <p className="text-2xl font-bold text-primary">{userGrowth[userGrowth.length - 1].users.toLocaleString('fa-IR')}</p>
              <p className="text-xs text-text-hint mt-1">کاربران کل</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-accent/10">
              <p className="text-2xl font-bold text-accent">{userGrowth[userGrowth.length - 1].ambassadors.toLocaleString('fa-IR')}</p>
              <p className="text-xs text-text-hint mt-1">سفیران</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-blue-50">
              <p className="text-2xl font-bold text-blue-500">{revenueData.reduce((a, b) => a + b.revenue, 0).toLocaleString('fa-IR')}</p>
              <p className="text-xs text-text-hint mt-1">درآمد کل (تومان)</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-purple-50">
              <p className="text-2xl font-bold text-purple-500">۸۶٪</p>
              <p className="text-xs text-text-hint mt-1">رضایت مشتریان</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
