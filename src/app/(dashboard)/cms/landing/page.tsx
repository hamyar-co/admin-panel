'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';

interface LandingSection {
  section: string;
  data: Record<string, unknown>;
  active: boolean;
  updatedAt: string;
}

const sectionLabels: Record<string, string> = {
  hero: 'هیرو',
  features: 'ویژگی‌ها',
  stats: 'آمار',
  how_it_works: 'نحوه کار',
  cta: 'فراخوان',
};

export default function LandingPage() {
  const [sections, setSections] = useState<LandingSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [editTarget, setEditTarget] = useState<LandingSection | null>(null);
  const [editData, setEditData] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSections();
  }, []);

  async function fetchSections() {
    setLoading(true);
    try {
      const res = await api.get<LandingSection[]>('/cms/landing');
      setSections(res.data);
    } catch {
      setSections([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(section: LandingSection) {
    try {
      await api.put(`/cms/landing/${section.section}`, {
        ...section,
        active: !section.active,
      });
      toast.success(section.active ? 'بخش غیرفعال شد' : 'بخش فعال شد');
      fetchSections();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در تغییر وضعیت');
    }
  }

  async function handleSaveData() {
    if (!editTarget) return;
    setSaving(true);
    try {
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(editData);
      } catch {
        toast.error('JSON نامعتبر است');
        setSaving(false);
        return;
      }
      await api.put(`/cms/landing/${editTarget.section}`, {
        section: editTarget.section,
        data: parsed,
        active: editTarget.active,
      });
      toast.success('داده‌های بخش به‌روزرسانی شد');
      setEditTarget(null);
      fetchSections();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در ذخیره');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-40 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">صفحه اصلی</h1>
        <p className="text-text-hint text-sm mt-1">مدیریت بخش‌های صفحه اصلی سایت</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((section) => (
          <div
            key={section.section}
            className={`card p-5 transition-all ${!section.active ? 'opacity-60' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-text-primary">
                {sectionLabels[section.section] || section.section}
              </h3>
              <button
                onClick={() => handleToggleActive(section)}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  section.active ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    section.active ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-text-hint mb-3">
              آخرین ویرایش: {new Date(section.updatedAt).toLocaleDateString('fa-IR')}
            </p>
            <button
              onClick={() => {
                setEditTarget(section);
                setEditData(JSON.stringify(section.data, null, 2));
              }}
              className="text-sm text-primary font-medium hover:text-primary-600 transition-colors"
            >
              ویرایش داده‌ها
            </button>
          </div>
        ))}
      </div>

      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setEditTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] flex flex-col">
            <h3 className="text-lg font-bold text-text-primary mb-1">
              ویرایش {sectionLabels[editTarget.section] || editTarget.section}
            </h3>
            <p className="text-sm text-text-hint mb-4">داده‌های JSON این بخش را ویرایش کنید</p>
            <textarea
              value={editData}
              onChange={(e) => setEditData(e.target.value)}
              className="input-field flex-1 min-h-[300px] font-mono text-sm"
              dir="ltr"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setEditTarget(null)}
                disabled={saving}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-text-secondary font-medium hover:bg-brand-neutral transition-colors disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                onClick={handleSaveData}
                disabled={saving}
                className="flex-1 px-4 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving && (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                ذخیره
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
