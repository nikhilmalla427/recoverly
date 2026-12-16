import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ImagePlus, Shield, Upload, X } from 'lucide-react';
import { itemService } from '../services/itemService';
import { useToast } from '../hooks/useToast';
import {
  CONTACT_PREFERENCES,
  ITEM_CATEGORIES,
  resolveImageUrl,
} from '../utils/constants';

export default function PostItemPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';

  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    type: initialType,
    title: '',
    description: '',
    category: 'Electronics',
    location: '',
    date: new Date().toISOString().split('T')[0],
    contactPreference: 'in-app',
    contactInfo: '',
    isAnonymous: false,
    identifyingHint: '',
    reward: '',
    tags: '',
    imageUrl: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    async function loadItem() {
      try {
        const { item } = await itemService.getItemById(id);
        if (!active) return;
        setForm({
          type: item.type,
          title: item.title,
          description: item.description,
          category: item.category,
          location: item.location,
          date: item.date ? new Date(item.date).toISOString().split('T')[0] : '',
          contactPreference: item.contactPreference || 'in-app',
          contactInfo: item.contactInfo || '',
          isAnonymous: Boolean(item.isAnonymous),
          identifyingHint: item.identifyingHint || '',
          reward: item.reward || '',
          tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
          imageUrl: item.image || '',
        });
        if (item.image) setPreviewUrl(resolveImageUrl(item.image));
      } catch (err) {
        showToast(err.message, 'error');
        navigate('/dashboard');
      } finally {
        if (active) setLoadingInitial(false);
      }
    }
    loadItem();
    return () => {
      active = false;
    };
  }, [id, isEdit, navigate, showToast]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5 MB', 'error');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setForm((prev) => ({ ...prev, imageUrl: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      showToast('Title must be at least 3 characters', 'error');
      return;
    }
    if (form.description.trim().length < 10) {
      showToast('Description must be at least 10 characters', 'error');
      return;
    }
    if (
      (form.contactPreference === 'email' || form.contactPreference === 'phone') &&
      !form.contactInfo.trim()
    ) {
      showToast('Please provide contact details for your chosen preference', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('type', form.type);
      payload.append('title', form.title.trim());
      payload.append('description', form.description.trim());
      payload.append('category', form.category);
      payload.append('location', form.location.trim());
      payload.append('date', form.date);
      payload.append('contactPreference', form.contactPreference);
      payload.append('contactInfo', form.contactInfo.trim());
      payload.append('isAnonymous', String(form.isAnonymous));
      payload.append('identifyingHint', form.identifyingHint.trim());
      payload.append('reward', form.reward.trim());
      payload.append('tags', form.tags);
      if (imageFile) {
        payload.append('image', imageFile);
      } else if (form.imageUrl.trim()) {
        payload.append('imageUrl', form.imageUrl.trim());
      } else if (isEdit) {
        payload.append('imageUrl', '');
      }

      const res = isEdit
        ? await itemService.updateItem(id, payload)
        : await itemService.createItem(payload);

      showToast(
        isEdit ? 'Listing updated successfully!' : 'Listing published! Checking for smart matches...',
        'success'
      );
      navigate(`/items/${res.item._id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {isEdit ? 'Edit Listing' : 'Report a Lost or Found Item'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Detailed descriptions and locations improve automated match accuracy.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Type Switch */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Report Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                value: 'lost',
                title: 'I Lost Something',
                sub: 'Looking for a misplaced item',
                activeClass:
                  'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
              },
              {
                value: 'found',
                title: 'I Found Something',
                sub: 'Help return an item to its owner',
                activeClass:
                  'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
              },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setForm({ ...form, type: option.value })}
                className={`rounded-xl border-2 p-3.5 text-left transition ${
                  form.type === option.value
                    ? option.activeClass
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <p className="text-sm font-bold">{option.title}</p>
                <p className="mt-0.5 text-xs opacity-80">{option.sub}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Title & Category */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Item Title *
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder={
                form.type === 'lost'
                  ? 'e.g. Apple AirPods Pro in Navy Case'
                  : 'e.g. Found Silver Keys near Central Station'
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Date {form.type === 'lost' ? 'Lost' : 'Found'} *
            </label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        {/* Location & Tags */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Location {form.type === 'lost' ? 'Lost' : 'Found'} *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Central Library, 2nd Floor"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Keywords / Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="e.g. navy, apple, carabiner"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Description *
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe distinguishing marks, brand, color, contents, or exact area where it was last seen..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Item Photo (Optional, max 5 MB)
          </label>
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
              <img src={previewUrl} alt="Preview" className="h-52 w-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40">
              <ImagePlus className="h-8 w-8 text-slate-400" />
              <span className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Click to upload an image
              </span>
              <span className="mt-0.5 text-xs text-slate-500">PNG, JPG, WEBP up to 5 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Optional Reward or Verification Prompt */}
        <div className="grid gap-4 sm:grid-cols-2">
          {form.type === 'lost' ? (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Reward (Optional)
              </label>
              <input
                type="text"
                value={form.reward}
                onChange={(e) => setForm({ ...form, reward: e.target.value })}
                placeholder="e.g. $25 reward"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Ownership Verification Hint (Optional)
              </label>
              <input
                type="text"
                value={form.identifyingHint}
                onChange={(e) => setForm({ ...form, identifyingHint: e.target.value })}
                placeholder="e.g. Tell me the wallpaper or sticker on the back"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Contact Preference
            </label>
            <select
              value={form.contactPreference}
              onChange={(e) => setForm({ ...form, contactPreference: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {CONTACT_PREFERENCES.map((pref) => (
                <option key={pref.value} value={pref.value}>
                  {pref.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {form.contactPreference !== 'in-app' && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Contact Details ({form.contactPreference === 'phone' ? 'Phone Number' : 'Email / Phone'})
            </label>
            <input
              type="text"
              value={form.contactInfo}
              onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
              placeholder="you@example.com or +1 555-234-5678"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        )}

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/40">
          <input
            type="checkbox"
            checked={form.isAnonymous}
            onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <Shield className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Post Anonymously
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hide your name and direct contact info; inquiries arrive securely via in-app messaging.
            </p>
          </div>
        </label>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            {submitting
              ? isEdit
                ? 'Saving...'
                : 'Publishing...'
              : isEdit
                ? 'Save Changes'
                : 'Publish Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
