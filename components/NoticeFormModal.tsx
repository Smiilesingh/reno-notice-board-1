import React, { useEffect, useRef } from 'react';
import { X, Calendar, Image as ImageIcon, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Notice, CreateNoticeInput } from '../types/notice';
import { NoticeSchema } from '../lib/validation';

interface NoticeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateNoticeInput) => Promise<boolean>;
  notice?: Notice | null; // If passed, we are in Edit mode
  isSubmitting: boolean;
}

interface FormValues {
  title: string;
  body: string;
  category: 'Exam' | 'Event' | 'General';
  priority: 'Normal' | 'Urgent';
  publishDate: string;
  image?: string;
}

export const NoticeFormModal: React.FC<NoticeFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  notice,
  isSubmitting,
}) => {
  const isEditMode = !!notice;
  const modalRef = useRef<HTMLDivElement>(null);

  // Initialize react-hook-form with Zod validation resolver
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(NoticeSchema),
    defaultValues: {
      title: '',
      body: '',
      category: 'General',
      priority: 'Normal',
      publishDate: new Date().toISOString().split('T')[0],
      image: '',
    },
  });

  // Watch fields for dynamic character counts or image previewing
  const imageValue = watch('image');
  const bodyValue = watch('body') || '';

  // Reset form / Prefill on mode change
  useEffect(() => {
    if (isOpen) {
      if (notice) {
        const dateObj = new Date(notice.publishDate);
        const formattedDate = !isNaN(dateObj.getTime())
          ? dateObj.toISOString().split('T')[0]
          : '';
        reset({
          title: notice.title,
          body: notice.body,
          category: notice.category,
          priority: notice.priority,
          publishDate: formattedDate,
          image: notice.image || '',
        });
      } else {
        reset({
          title: '',
          body: '',
          category: 'General',
          priority: 'Normal',
          publishDate: new Date().toISOString().split('T')[0],
          image: '',
        });
      }
    }
  }, [isOpen, notice, reset]);

  // Trap focus and close on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Lock background scrolling
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  const handleFormSubmit = async (values: FormValues) => {
    console.log('[NoticeFormModal] Submitting form. Form input publishDate string:', values.publishDate);
    const dateObj = new Date(values.publishDate);
    const isoString = values.publishDate ? dateObj.toISOString() : '';
    console.log('[NoticeFormModal] Converted date to ISO string for submission:', isoString);

    const formData: CreateNoticeInput = {
      title: values.title,
      body: values.body,
      category: values.category,
      priority: values.priority,
      publishDate: isoString,
      image: values.image.trim() ? values.image : null,
    };

    const success = await onSubmit(formData);
    if (success) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] animate-in fade-in-50 zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditMode ? 'Edit Notice' : 'Create New Notice'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('title')}
              placeholder="e.g. Midterm Examination Schedule"
              className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-4 transition-all duration-200 ${
                errors.title
                  ? 'border-red-300 focus:ring-red-100 focus:bg-white'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 focus:bg-white'
              }`}
            />
            {errors.title && (
              <p className="mt-1.5 text-xs font-medium text-red-500 flex items-center gap-1">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Grid: Category and Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                {...register('category')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all duration-200"
              >
                <option value="General">General</option>
                <option value="Exam">Exam</option>
                <option value="Event">Event</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Priority <span className="text-red-500">*</span>
              </label>
              <select
                {...register('priority')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all duration-200"
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent (Highly Visible)</option>
              </select>
            </div>
          </div>

          {/* Publish Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Publish Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                {...register('publishDate')}
                className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-4 transition-all duration-200 ${
                  errors.publishDate
                    ? 'border-red-300 focus:ring-red-100 focus:bg-white'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 focus:bg-white'
                }`}
              />
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.publishDate && (
              <p className="mt-1.5 text-xs font-medium text-red-500">
                {errors.publishDate.message}
              </p>
            )}
          </div>

          {/* Image URL (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Notice Image URL <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="relative mb-2">
              <input
                type="url"
                {...register('image')}
                placeholder="https://example.com/banner-image.jpg"
                className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-4 transition-all duration-200 ${
                  errors.image
                    ? 'border-red-300 focus:ring-red-100 focus:bg-white'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 focus:bg-white'
                }`}
              />
              <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.image && (
              <p className="mt-1.5 text-xs font-medium text-red-500">
                {errors.image.message}
              </p>
            )}

            {/* Quick Image Preview */}
            {imageValue && !errors.image && (
              <div className="relative mt-3 rounded-xl overflow-hidden border border-slate-200 max-h-36">
                <img
                  src={imageValue}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={() => setValue('image', '')}
                />
                <button
                  type="button"
                  onClick={() => setValue('image', '')}
                  className="absolute top-2 right-2 p-1 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full transition-colors"
                  title="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Body Content */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Notice Body <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register('body')}
              placeholder="Provide complete descriptions or announcements regarding this notice..."
              rows={4}
              className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-4 transition-all duration-200 resize-none ${
                errors.body
                  ? 'border-red-300 focus:ring-red-100 focus:bg-white'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 focus:bg-white'
              }`}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.body ? (
                <p className="text-xs font-medium text-red-500">{errors.body.message}</p>
              ) : (
                <span className="text-[11px] text-slate-400 font-medium">
                  {bodyValue.length}/5000 characters
                </span>
              )}
            </div>
          </div>

          {/* Hidden Form Submit Button */}
          <button type="submit" className="hidden" />
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 rounded-b-2xl flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl transition-all duration-150 focus:outline-none disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit(handleFormSubmit)}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all duration-150 shadow-md shadow-indigo-100 hover:shadow-lg hover:shadow-indigo-200 focus:outline-none disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Saving...</span>
              </>
            ) : (
              <span>{isEditMode ? 'Update Notice' : 'Publish Notice'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
