'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import dynamic from 'next/dynamic';

const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false });

interface BlogPostForm {
  title: string;
  slug: string;
  category: string;
  tags: string;
  coverImage: string;
  excerpt: string;
  content: string;
  published: boolean;
  featured: boolean;
}

export default function BlogFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [form, setForm] = useState<BlogPostForm>({
    title: '',
    slug: '',
    category: '',
    tags: '',
    coverImage: '',
    excerpt: '',
    content: '',
    published: false,
    featured: false,
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);

  useEffect(() => {
    if (!isNew) {
      fetchPost();
    }
  }, []);

  async function fetchPost() {
    try {
      const res = await api.get<BlogPostForm>(`/cms/blog/${params.id}`);
      const data = res.data;
      setForm({
        ...data,
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : data.tags || '',
      });
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در دریافت نوشته');
      router.push('/cms/blog');
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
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
      const body = {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };

      if (isNew) {
        await api.post('/cms/blog', body);
        toast.success('نوشته ایجاد شد');
      } else {
        await api.put(`/cms/blog/${params.id}`, body);
        toast.success('نوشته به‌روزرسانی شد');
      }
      router.push('/cms/blog');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'خطا در ذخیره نوشته');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="card p-6 space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
          href="/cms/blog"
          className="p-2 rounded-lg hover:bg-brand-neutral transition-colors"
        >
          <svg className="w-5 h-5 text-text-secondary rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {isNew ? 'نوشته جدید' : 'ویرایش نوشته'}
          </h1>
          <p className="text-text-hint text-sm mt-1">
            {isNew ? 'ایجاد نوشته جدید' : 'ویرایش نوشته وبلاگ'}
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
              placeholder="عنوان نوشته"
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

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">دسته‌بندی</label>
            <input
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input-field"
              placeholder="دسته‌بندی"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">برچسب‌ها</label>
            <input
              type="text"
              name="tags"
              value={form.tags}
              onChange={handleChange}
              className="input-field"
              placeholder="برچسب۱, برچسب۲, برچسب۳"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">تصویر شاخص</label>
            <input
              type="text"
              name="coverImage"
              value={form.coverImage}
              onChange={handleChange}
              className="input-field"
              placeholder="https://example.com/image.jpg"
              dir="ltr"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">خلاصه</label>
            <textarea
              name="excerpt"
              value={form.excerpt}
              onChange={handleChange}
              className="input-field"
              placeholder="خلاصه نوشته"
              rows={3}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-primary">محتوا</label>
          <RichTextEditor
            value={form.content}
            onChange={(html) => setForm((prev) => ({ ...prev, content: html }))}
            placeholder="متن اصلی نوشته..."
            minHeight={400}
          />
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

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-text-primary">نوشته ویژه</span>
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
            {isNew ? 'ایجاد نوشته' : 'ذخیره تغییرات'}
          </button>
          <Link
            href="/cms/blog"
            className="px-4 py-2.5 border border-gray-200 rounded-lg text-text-secondary font-medium hover:bg-brand-neutral transition-colors"
          >
            انصراف
          </Link>
        </div>
      </form>
    </div>
  );
}
