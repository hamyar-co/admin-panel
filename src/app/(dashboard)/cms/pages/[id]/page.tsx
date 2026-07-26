'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import dynamic from 'next/dynamic';

const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false });

interface PageForm {
  title: string;
  slug: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
}

export default function PageFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [form, setForm] = useState<PageForm>({
    title: '',
    slug: '',
    content: '',
    metaTitle: '',
    metaDescription: '',
    published: false,
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);

  useEffect(() => {
    if (!isNew) {
      fetchPage();
    }
  }, []);

  async function fetchPage() {
    try {
      const res = await api.get<PageForm>(`/cms/pages/${params.id}`);
      setForm(res.data);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در دریافت برگه');
      router.push('/cms/pages');
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function generateSlug(title: string) {
    return title
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^آ-یa-zA-Z0-9\-]/g, '')
      .toLowerCase();
  }

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const title = e.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      slug: isNew ? generateSlug(title) : prev.slug,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('عنوان الزامی است');
      return;
    }
    if (!form.slug.trim()) {
      toast.error('اسلاگ الزامی است');
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        await api.post('/cms/pages', form);
        toast.success('برگه ایجاد شد');
      } else {
        await api.put(`/cms/pages/${params.id}`, form);
        toast.success('برگه به‌روزرسانی شد');
      }
      router.push('/cms/pages');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در ذخیره برگه');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="card p-6 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-10 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/cms/pages"
          className="p-2 rounded-lg hover:bg-brand-neutral transition-colors"
        >
          <svg className="w-5 h-5 text-text-secondary rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {isNew ? 'برگه جدید' : 'ویرایش برگه'}
          </h1>
          <p className="text-text-hint text-sm mt-1">
            {isNew ? 'ایجاد برگه جدید' : 'ویرایش برگه'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">عنوان *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleTitleChange}
              className="input-field"
              placeholder="عنوان برگه"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">اسلاگ *</label>
            <input
              type="text"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              className="input-field"
              placeholder="url-slug"
              required
              dir="ltr"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-primary">محتوا</label>
          <RichTextEditor
            value={form.content}
            onChange={(html) => setForm((prev) => ({ ...prev, content: html }))}
            placeholder="متن برگه..."
            minHeight={400}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">متا عنوان</label>
            <input
              type="text"
              name="metaTitle"
              value={form.metaTitle}
              onChange={handleChange}
              className="input-field"
              placeholder="SEO title"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">متا توضیحات</label>
            <textarea
              name="metaDescription"
              value={form.metaDescription}
              onChange={handleChange}
              className="input-field"
              placeholder="SEO description"
              rows={3}
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="published"
              checked={form.published}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-text-primary">منتشر شود</span>
          </label>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            {saving && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {isNew ? 'ایجاد برگه' : 'ذخیره تغییرات'}
          </button>
          <Link
            href="/cms/pages"
            className="px-4 py-2.5 border border-gray-200 rounded-lg text-text-secondary font-medium hover:bg-brand-neutral transition-colors"
          >
            انصراف
          </Link>
        </div>
      </form>
    </div>
  );
}
