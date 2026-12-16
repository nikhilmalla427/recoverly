import { useState } from 'react';
import { Mail, Phone, Send, Shield, X } from 'lucide-react';
import { messageService } from '../services/messageService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function ContactModal({ item, open, onClose }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [content, setContent] = useState('');
  const [contactReply, setContactReply] = useState(user?.email || '');
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!open || !item) return null;

  const showDirectContact =
    !item.isAnonymous &&
    item.contactInfo &&
    item.contactPreference !== 'in-app';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      showToast('Please enter a message of at least 5 characters', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await messageService.sendMessage({
        itemId: item._id,
        content: content.trim(),
        contactReply: contactReply.trim(),
        anonymous,
      });
      showToast('Message delivered securely to the poster!', 'success');
      setContent('');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="animate-fade-in w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Contact {item.type === 'lost' ? 'Item Owner' : 'Item Finder'}
            </h3>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Regarding: <span className="font-medium text-slate-700 dark:text-slate-200">{item.title}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {showDirectContact && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Direct Contact Provided
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100">
              {item.contactPreference === 'phone' ? (
                <a
                  href={`tel:${item.contactInfo}`}
                  className="inline-flex items-center gap-1.5 text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <Phone className="h-4 w-4" />
                  {item.contactInfo}
                </a>
              ) : (
                <a
                  href={`mailto:${item.contactInfo}?subject=${encodeURIComponent(`Regarding: ${item.title}`)}`}
                  className="inline-flex items-center gap-1.5 text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <Mail className="h-4 w-4" />
                  {item.contactInfo}
                </a>
              )}
            </div>
          </div>
        )}

        {item.identifyingHint && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <span className="font-bold">Verification prompt from poster: </span>
            {item.identifyingHint}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Your Message
            </label>
            <textarea
              rows={4}
              required
              minLength={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share identifying details, serial numbers, or arrange a safe public meetup spot..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Reply Contact (Optional)
            </label>
            <input
              type="text"
              value={contactReply}
              onChange={(e) => setContactReply(e.target.value)}
              placeholder="Email or phone if you want a direct reply"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <Shield className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-slate-700 dark:text-slate-300">
              Send anonymously (hide my display name)
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
