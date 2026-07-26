'use client';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4" dir="rtl">
      <p className="text-red-500 font-medium">خطا در بارگذاری داشبورد</p>
      <p className="text-text-hint text-sm">{error.message}</p>
      <button onClick={reset} className="btn-primary btn-sm">
        تلاش مجدد
      </button>
    </div>
  );
}
