'use client';

const statusConfig: Record<string, { label: string; className: string }> = {
  // Ambassador status
  pending: { label: 'در انتظار تأیید', className: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
  approved: { label: 'تأیید شده', className: 'bg-green-50 text-green-600 border-green-200' },
  rejected: { label: 'رد شده', className: 'bg-red-50 text-red-600 border-red-200' },
  banned: { label: 'مسدود', className: 'bg-red-50 text-red-600 border-red-200' },

  // Request status
  open: { label: 'باز', className: 'bg-blue-50 text-blue-600 border-blue-200' },
  bidding: { label: 'در انتظار پیشنهاد', className: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
  accepted: { label: 'پذیرفته شده', className: 'bg-purple-50 text-purple-600 border-purple-200' },
  in_progress: { label: 'در حال انجام', className: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  pending_confirmation: { label: 'در انتظار تأیید', className: 'bg-orange-50 text-orange-600 border-orange-200' },
  completed: { label: 'تکمیل شده', className: 'bg-green-50 text-green-600 border-green-200' },
  cancelled: { label: 'لغو شده', className: 'bg-gray-50 text-gray-600 border-gray-200' },
  expired: { label: 'منقضی شده', className: 'bg-gray-50 text-gray-600 border-gray-200' },
  disputed: { label: 'اختلاف', className: 'bg-red-50 text-red-600 border-red-200' },

  // Payment status
  failed: { label: 'ناموفق', className: 'bg-red-50 text-red-600 border-red-200' },
  pending_payment: { label: 'در انتظار پرداخت', className: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
  holding: { label: 'در امانت', className: 'bg-blue-50 text-blue-600 border-blue-200' },
  released: { label: 'آزاد شده', className: 'bg-green-50 text-green-600 border-green-200' },
  reversed: { label: 'برگشت داده شده', className: 'bg-gray-50 text-gray-600 border-gray-200' },
};

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'bg-gray-50 text-gray-600 border-gray-200' };
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${sizeClass} ${config.className}`}>
      {config.label}
    </span>
  );
}
