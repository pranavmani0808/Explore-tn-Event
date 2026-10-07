import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { saveFestivalSuggestion } from '@/lib/state/events-state-manager';

interface SuggestEventModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SuggestEventModal: React.FC<SuggestEventModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    festivalName: '',
    district: 'Madurai',
    traditionalMonth: 'Chithirai (April–May)',
    description: '',
    culturalSignificance: '',
    submitterName: '',
    submitterEmail: '',
  });

  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFestivalSuggestion(formData);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#0d121a] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Suggest a Tamil Nadu Event / Festival</h3>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="size-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-2">
            <CheckCircle2 className="size-10 text-emerald-400 mx-auto" />
            <p className="text-sm font-bold text-white">Thank you for submitting!</p>
            <p className="text-xs text-zinc-400 font-mono">
              Your suggestion has been queued for staff review before appearing publicly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                Event or Festival Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Alanganallur Jallikattu"
                value={formData.festivalName}
                onChange={(e) => setFormData({ ...formData, festivalName: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                  District *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Madurai"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                  Celebration Month / Dates
                </label>
                <input
                  type="text"
                  placeholder="e.g. Thai (January 15)"
                  value={formData.traditionalMonth}
                  onChange={(e) => setFormData({ ...formData, traditionalMonth: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                Description & Rituals
              </label>
              <textarea
                rows={3}
                placeholder="Key celebrations, processions, and traveler tips..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="Explorer name"
                  value={formData.submitterName}
                  onChange={(e) => setFormData({ ...formData, submitterName: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  placeholder="you@email.com"
                  value={formData.submitterEmail}
                  onChange={(e) => setFormData({ ...formData, submitterEmail: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Submit for Staff Review
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
