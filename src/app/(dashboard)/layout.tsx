'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/Sidebar';

const breadcrumbMap: Record<string, string> = {
  '/dashboard': 'داشبورد',
  '/ambassadors': 'سفیران',
  '/ambassadors/pending': 'در انتظار تأیید',
  '/users': 'کاربران',
  '/admins': 'مدیران',
  '/requests': 'درخواست‌ها',
  '/requests/disputes': 'اختلافات',
  '/payments': 'پرداخت‌ها',
  '/analytics': 'تحلیل‌ها',
  '/notifications': 'اعلان‌ها',
  '/docker': 'Docker',
  '/vault': 'Vault',
  '/health': 'سلامت سیستم',
  '/cms/blog': 'نوشته‌ها',
  '/cms/blog/new': 'نوشته جدید',
  '/cms/pages': 'برگه‌ها',
  '/cms/pages/new': 'برگه جدید',
  '/cms/settings': 'تنظیمات',
  '/cms/landing': 'صفحه اصلی',
};

function getBreadcrumbs(pathname: string): { label: string; href: string }[] {
  const parts = pathname.split('/').filter(Boolean);
  const crumbs: { label: string; href: string }[] = [];
  let href = '';
  for (const part of parts) {
    href += '/' + part;
    const label = breadcrumbMap[href] || part;
    if (label) crumbs.push({ label, href });
  }
  return crumbs;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, loading, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-neutral">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <div className="min-h-screen flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 bg-white border-b border-gray-100">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-brand-neutral transition-colors"
              >
                <svg className="w-6 h-6 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <nav className="flex items-center gap-2 text-sm text-text-hint">
                {breadcrumbs.map((crumb, i) => (
                  <span key={crumb.href} className="flex items-center gap-2">
                    {i > 0 && (
                      <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                    {i === breadcrumbs.length - 1 ? (
                      <span className="text-text-primary font-medium">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href} className="hover:text-primary transition-colors">
                        {crumb.label}
                      </Link>
                    )}
                  </span>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-left">
                <p className="text-sm font-medium text-text-primary">{user?.name}</p>
                <p className="text-xs text-text-hint">
                  {user?.role === 'super_admin' ? 'مدیر ارشد' : 'مدیر'}
                </p>
              </div>
              <div className="w-9 h-9 bg-primary-50 rounded-full flex items-center justify-center">
                <span className="text-primary font-bold text-sm">
                  {user?.name?.charAt(0) || 'م'}
                </span>
              </div>
              <button
                onClick={logout}
                className="mr-3 p-2 rounded-lg hover:bg-red-50 text-text-hint hover:text-red-500 transition-colors"
                title="خروج"
              >
                <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main className="admin-container py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
