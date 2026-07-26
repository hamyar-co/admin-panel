'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';

interface Setting {
  key: string;
  value: string;
  group: string;
  description: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupFilter, setGroupFilter] = useState('');
  const [editTarget, setEditTarget] = useState<Setting | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ key: '', value: '', group: '', description: '' });

  useEffect(() => {
    fetchSettings();
  }, [groupFilter]);

  async function fetchSettings() {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {};
      if (groupFilter) params.group = groupFilter;
      const res = await api.get<Setting[]>('/cms/settings', params);
      setSettings(res.data);
    } catch {
      setSettings([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit() {
    if (!editTarget) return;
    setSaving(true);
    try {
      await api.put(`/cms/settings/${editTarget.key}`, { value: editValue });
      toast.success('تنظیم به‌روزرسانی شد');
      setEditTarget(null);
      fetchSettings();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در ذخیره تنظیم');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate() {
    if (!newForm.key.trim() || !newForm.value.trim()) {
      toast.error('کلید و مقدار الزامی هستند');
      return;
    }
    setSaving(true);
    try {
      await api.post('/cms/settings', newForm);
      toast.success('تنظیم جدید ایجاد شد');
      setShowNew(false);
      setNewForm({ key: '', value: '', group: '', description: '' });
      fetchSettings();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در ایجاد تنظیم');
    } finally {
      setSaving(false);
    }
  }

  const groups = Array.from(new Set(settings.map((s) => s.group).filter(Boolean)));

  const grouped = settings.reduce((acc, s) => {
    const group = s.group || 'سایر';
    if (!acc[group]) acc[group] = [];
    acc[group].push(s);
    return acc;
  }, {} as Record<string, Setting[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">تنظیمات</h1>
          <p className="text-text-hint text-sm mt-1">مدیریت تنظیمات سامانه</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="btn-primary btn-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          تنظیم جدید
        </button>
      </div>

      {groups.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setGroupFilter('')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              !groupFilter
                ? 'bg-primary text-white'
                : 'bg-white text-text-secondary border border-gray-200 hover:bg-brand-neutral'
            }`}
          >
            همه
          </button>
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setGroupFilter(g)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                groupFilter === g
                  ? 'bg-primary text-white'
                  : 'bg-white text-text-secondary border border-gray-200 hover:bg-brand-neutral'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="card p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-16 w-full" />
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="card p-12 text-center text-text-hint">تنظیمی یافت نشد</div>
      ) : (
        Object.entries(grouped).map(([group, items]) => (
          <div key={group} className="card overflow-hidden">
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
              <h3 className="font-medium text-text-primary">{group}</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {items.map((setting) => (
                <div
                  key={setting.key}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-text-secondary">
                        {setting.key}
                      </code>
                    </div>
                    <p className="text-xs text-text-hint mt-1 line-clamp-1">{setting.description}</p>
                    <p className="text-sm text-text-primary mt-1 truncate font-mono">
                      {setting.value}
                    </p>
                  </div>
                  <button
                    onClick={() => { setEditTarget(setting); setEditValue(setting.value); }}
                    className="px-3 py-1 text-xs font-medium bg-primary-50 text-primary rounded-lg hover:bg-primary-100 transition-colors shrink-0"
                  >
                    ویرایش
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setEditTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">ویرایش تنظیم</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">کلید</label>
                <code className="block text-sm font-mono bg-gray-100 px-3 py-2 rounded text-text-secondary">
                  {editTarget.key}
                </code>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">مقدار</label>
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="input-field"
                  rows={4}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditTarget(null)}
                disabled={saving}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-text-secondary font-medium hover:bg-brand-neutral transition-colors disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                onClick={handleEdit}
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

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowNew(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">تنظیم جدید</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">کلید *</label>
                <input
                  type="text"
                  value={newForm.key}
                  onChange={(e) => setNewForm((p) => ({ ...p, key: e.target.value }))}
                  className="input-field"
                  placeholder="setting_key"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">مقدار *</label>
                <textarea
                  value={newForm.value}
                  onChange={(e) => setNewForm((p) => ({ ...p, value: e.target.value }))}
                  className="input-field"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">گروه</label>
                <input
                  type="text"
                  value={newForm.group}
                  onChange={(e) => setNewForm((p) => ({ ...p, group: e.target.value }))}
                  className="input-field"
                  placeholder="general"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">توضیحات</label>
                <textarea
                  value={newForm.description}
                  onChange={(e) => setNewForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowNew(false)}
                disabled={saving}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-text-secondary font-medium hover:bg-brand-neutral transition-colors disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                onClick={handleCreate}
                disabled={saving}
                className="flex-1 px-4 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving && (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                ایجاد
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
