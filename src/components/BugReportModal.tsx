import { useState } from 'react';
import { X } from 'lucide-react';

interface BugReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: 'staff' | 'parent';
  userName?: string;
}

export function BugReportModal({
  isOpen,
  onClose,
  userRole,
  userName,
}: BugReportModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      setSubmitMessage({ type: 'error', text: 'Please fill in title and description.' });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const browserInfo = `${navigator.userAgent}`;
      const page = window.location.pathname;

      const res = await fetch('/api/bug-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          page,
          browserInfo,
          userRole,
        }),
        credentials: 'same-origin',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to submit bug report');
      }

      setSubmitMessage({ type: 'success', text: 'Thank you! Bug report submitted.' });
      setTitle('');
      setDescription('');

      setTimeout(() => {
        onClose();
        setSubmitMessage(null);
      }, 1500);
    } catch (err: any) {
      setSubmitMessage({ type: 'error', text: err.message || 'Error submitting bug report' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐛</span>
            <h2 className="text-lg font-bold text-white">Report a Bug</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-orange-700 p-1 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <label htmlFor="bug-title" className="block text-sm font-medium text-slate-700">
              Bug Title
            </label>
            <input
              id="bug-title"
              type="text"
              placeholder="Brief summary of the issue"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="bug-description" className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="bug-description"
              placeholder="What happened? What did you expect to happen?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              rows={4}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
          </div>

          {/* Auto-detected info */}
          <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-600 space-y-1">
            <p>
              <strong>Page:</strong> {window.location.pathname || '/'}
            </p>
            {userName && (
              <p>
                <strong>Reported by:</strong> {userName}
              </p>
            )}
          </div>

          {/* Messages */}
          {submitMessage && (
            <div
              className={`p-3 rounded-lg text-sm ${
                submitMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {submitMessage.text}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !description.trim()}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Report Bug'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
