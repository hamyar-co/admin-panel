'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PhotoViewerModal from '@/components/PhotoViewerModal';
import ConfirmModal from '@/components/ConfirmModal';
import { api } from '@/lib/api';

interface PendingAmbassador {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  nationalIdImg: string;
  selfieImg: string;
  createdAt: string;
  bio: string;
  city: string;
}

export default function PendingVerificationsPage() {
  const [ambassadors, setAmbassadors] = useState<PendingAmbassador[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<{ url: string; title: string } | null>(null);
  const [actionTarget, setActionTarget] = useState<PendingAmbassador | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchPending();
  }, []);

  async function fetchPending() {
    setLoading(true);
    try {
      const res = await api.get<PendingAmbassador[]>('/ambassadors/pending');
      setAmbassadors(res.data);
    } catch {
      setAmbassadors([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(ambassador: PendingAmbassador) {
    setActionLoading(true);
    try {
      await api.post(`/ambassadors/${ambassador.id}/approve`);
      toast.success(`سفیر ${ambassador.name} با موفقیت تأیید شد`);
      setActionTarget(null);
      setActionType(null);
      fetchPending();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در تأیید سفیر');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject(ambassador: PendingAmbassador) {
    setActionLoading(true);
    try {
      await api.post(`/ambassadors/${ambassador.id}/reject`, { reason: rejectReason });
      toast.success(`سفیر ${ambassador.name} رد شد`);
      setShowRejectModal(false);
      setActionTarget(null);
      setActionType(null);
      setRejectReason('');
      fetchPending();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در رد سفیر');
    } finally {
      setActionLoading(false);
    }
  }

  function openRejectModal(ambassador: PendingAmbassador) {
    setActionTarget(ambassador);
    setActionType('reject');
    setShowRejectModal(true);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">در انتظار تأیید</h1>
          <p className="text-text-hint text-sm mt-1">بررسی و تأیید سفیران جدید</p>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-6">
              <div className="flex gap-4">
                <div className="skeleton w-20 h-20 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-5 w-40" />
                  <div className="skeleton h-4 w-28" />
                  <div className="skeleton h-4 w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (ambassadors.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">در انتظار تأیید</h1>
          <p className="text-text-hint text-sm mt-1">بررسی و تأیید سفیران جدید</p>
        </div>
        <div className="card p-12 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-bold text-text-primary mb-2">همه سفیران تأیید شده‌اند</h3>
          <p className="text-text-hint">در حال حاضر سفیر جدیدی برای تأیید وجود ندارد</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">در انتظار تأیید</h1>
        <p className="text-text-hint text-sm mt-1">
          {ambassadors.length} سفیر در انتظار بررسی
        </p>
      </div>

      <div className="space-y-4">
        {ambassadors.map((amb) => (
          <div key={amb.id} className="card overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-text-primary">{amb.name}</h3>
                      <p className="text-sm text-text-hint mt-0.5">{amb.phone}</p>
                    </div>
                    <span className="px-3 py-1 bg-yellow-50 text-yellow-600 border border-yellow-200 rounded-full text-xs font-medium">
                      در انتظار بررسی
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-brand-neutral rounded-lg p-3">
                      <p className="text-xs text-text-hint">کد ملی</p>
                      <p className="text-sm font-medium text-text-primary mt-0.5">{amb.nationalId}</p>
                    </div>
                    <div className="bg-brand-neutral rounded-lg p-3">
                      <p className="text-xs text-text-hint">شهر</p>
                      <p className="text-sm font-medium text-text-primary mt-0.5">{amb.city || 'ارومیه'}</p>
                    </div>
                    <div className="bg-brand-neutral rounded-lg p-3 sm:col-span-2">
                      <p className="text-xs text-text-hint">بیوگرافی</p>
                      <p className="text-sm text-text-primary mt-0.5">{amb.bio || '—'}</p>
                    </div>
                    <div className="bg-brand-neutral rounded-lg p-3 sm:col-span-2">
                      <p className="text-xs text-text-hint">تاریخ ثبت‌نام</p>
                      <p className="text-sm font-medium text-text-primary mt-0.5">
                        {new Date(amb.createdAt).toLocaleDateString('fa-IR')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col gap-3">
                  <button
                    onClick={() => setSelectedPhoto({ url: amb.nationalIdImg, title: 'تصویر کارت ملی' })}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:bg-brand-neutral transition-colors"
                  >
                    <div className="w-24 h-16 bg-brand-neutral rounded-lg flex items-center justify-center">
                      {amb.nationalIdImg ? (
                        <img src={amb.nationalIdImg} alt="ملی" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <svg className="w-8 h-8 text-text-hint" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      )}
                    </div>
                    <span className="text-[10px] text-text-hint">کارت ملی</span>
                  </button>

                  <button
                    onClick={() => setSelectedPhoto({ url: amb.selfieImg, title: 'تصویر سلفی' })}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:bg-brand-neutral transition-colors"
                  >
                    <div className="w-24 h-16 bg-brand-neutral rounded-lg flex items-center justify-center">
                      {amb.selfieImg ? (
                        <img src={amb.selfieImg} alt="سلفی" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <svg className="w-8 h-8 text-text-hint" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      )}
                    </div>
                    <span className="text-[10px] text-text-hint">سلفی</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => openRejectModal(amb)}
                  className="px-5 py-2 border border-red-200 text-red-500 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                >
                  رد
                </button>
                <button
                  onClick={() => { setActionTarget(amb); setActionType('approve'); }}
                  className="px-5 py-2 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent-500 transition-colors"
                >
                  تأیید
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PhotoViewerModal
        open={!!selectedPhoto}
        imageUrl={selectedPhoto?.url || ''}
        title={selectedPhoto?.title || ''}
        onClose={() => setSelectedPhoto(null)}
      />

      <ConfirmModal
        open={actionType === 'approve' && !!actionTarget}
        title="تأیید سفیر"
        message={`آیا از تأیید "${actionTarget?.name}" به عنوان سفیر اطمینان دارید؟`}
        confirmLabel="تأیید"
        variant="info"
        loading={actionLoading}
        onConfirm={() => actionTarget && handleApprove(actionTarget)}
        onCancel={() => { setActionTarget(null); setActionType(null); }}
      />

      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${showRejectModal ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/40" onClick={() => setShowRejectModal(false)} />
        <div className="relative bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
          <div className="flex flex-col items-center text-center mb-6">
            <svg className="w-12 h-12 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <h3 className="text-lg font-bold text-text-primary">رد سفیر</h3>
            <p className="text-sm text-text-secondary mt-2">
              آیا از رد "{actionTarget?.name}" اطمینان دارید؟
            </p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              دلیل رد (اختیاری)
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="input-field min-h-[80px] resize-none"
              placeholder="دلیل رد را وارد کنید..."
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setShowRejectModal(false); setRejectReason(''); }}
              disabled={actionLoading}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-text-secondary font-medium hover:bg-brand-neutral transition-colors disabled:opacity-50"
            >
              انصراف
            </button>
            <button
              onClick={() => actionTarget && handleReject(actionTarget)}
              disabled={actionLoading}
              className="flex-1 px-4 py-2.5 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {actionLoading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              رد سفیر
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
