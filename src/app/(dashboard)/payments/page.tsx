'use client';

import { useState, useEffect } from 'react';
import DataTable from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';
import StatsCard from '@/components/StatsCard';
import { api } from '@/lib/api';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'escrow_hold' | 'escrow_release' | 'escrow_reverse' | 'commission';
  amount: number;
  status: 'completed' | 'failed' | 'pending_payment';
  referenceId: string;
  description: string;
  userName: string;
  createdAt: string;
}

interface WalletBalances {
  totalBalance: number;
  totalLocked: number;
  platformCommission: number;
  pendingPayouts: number;
}

const typeLabels: Record<string, string> = {
  deposit: 'واریز',
  withdraw: 'برداشت',
  escrow_hold: 'مسدود در امانت',
  escrow_release: 'آزادسازی امانت',
  escrow_reverse: 'برگشت امانت',
  commission: 'کارمزد',
};

const typeOptions = [
  { value: '', label: 'همه' },
  { value: 'deposit', label: 'واریز' },
  { value: 'withdraw', label: 'برداشت' },
  { value: 'escrow_hold', label: 'مسدود در امانت' },
  { value: 'escrow_release', label: 'آزادسازی' },
  { value: 'escrow_reverse', label: 'برگشت' },
  { value: 'commission', label: 'کارمزد' },
];

export default function PaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [balances, setBalances] = useState<WalletBalances>({
    totalBalance: 0,
    totalLocked: 0,
    platformCommission: 0,
    pendingPayouts: 0,
  });

  useEffect(() => {
    fetchData();
  }, [typeFilter]);

  async function fetchData() {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {};
      if (typeFilter) params.type = typeFilter;
      const [txRes, walletRes] = await Promise.all([
        api.get<Transaction[]>('/payments/transactions', params),
        api.get<WalletBalances>('/payments/wallets/summary'),
      ]);
      setTransactions(txRes.data);
      setBalances(walletRes.data);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">پرداخت‌ها</h1>
        <p className="text-text-hint text-sm mt-1">مدیریت تراکنش‌ها و کیف پول‌ها</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="موجودی کل کاربران"
          value={`${balances.totalBalance.toLocaleString('fa-IR')} تومان`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <StatsCard
          title="مسدود در امانت"
          value={`${balances.totalLocked.toLocaleString('fa-IR')} تومان`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          }
        />
        <StatsCard
          title="کارمزد سکو"
          value={`${balances.platformCommission.toLocaleString('fa-IR')} تومان`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
          changeType="up"
        />
        <StatsCard
          title="پرداخت‌های در انتظار"
          value={`${balances.pendingPayouts.toLocaleString('fa-IR')} تومان`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        {typeOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setTypeFilter(opt.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              typeFilter === opt.value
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
          {
            key: 'type',
            header: 'نوع',
            render: (item: Transaction) => (
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                item.type === 'deposit' || item.type === 'escrow_release'
                  ? 'bg-green-50 text-green-600'
                  : item.type === 'withdraw' || item.type === 'escrow_hold'
                  ? 'bg-orange-50 text-orange-600'
                  : item.type === 'commission'
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-gray-50 text-gray-600'
              }`}>
                {typeLabels[item.type] || item.type}
              </span>
            ),
          },
          {
            key: 'amount',
            header: 'مبلغ',
            sortable: true,
            render: (item: Transaction) => (
              <span className={`font-medium ${
                item.type === 'deposit' || item.type === 'escrow_release' || item.type === 'commission'
                  ? 'text-accent' : 'text-red-500'
              }`}>
                {item.type === 'deposit' || item.type === 'escrow_release' || item.type === 'commission' ? '+' : '-'}
                {Number(item.amount).toLocaleString('fa-IR')} تومان
              </span>
            ),
          },
          { key: 'userName', header: 'کاربر' },
          {
            key: 'status',
            header: 'وضعیت',
            render: (item: Transaction) => <StatusBadge status={item.status} />,
          },
          {
            key: 'createdAt',
            header: 'تاریخ',
            sortable: true,
            render: (item: Transaction) =>
              new Date(item.createdAt).toLocaleDateString('fa-IR'),
          },
        ]}
        data={transactions}
        keyExtractor={(item) => item.id}
        searchPlaceholder="جستجوی تراکنش..."
        searchKeys={['userName', 'referenceId', 'description']}
        loading={loading}
        emptyMessage="تراکنشی یافت نشد"
      />
    </div>
  );
}
