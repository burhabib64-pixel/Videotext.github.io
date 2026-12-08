import { useState } from 'react';
import { X } from 'lucide-react';
import type { AppCategory, AppPlatform, AppUser, Language } from '../types/media';
import { COPY } from '../utils/i18n';
import { APP_CATEGORIES, APP_PLATFORMS, validateAppSubmission } from '../utils/validators';

interface ShareAppModalProps {
  open: boolean;
  onClose: () => void;
  onPublishApp: (payload: {
    name: string;
    developer: string;
    tagline: string;
    description: string;
    category: AppCategory;
    platform: AppPlatform;
    version: string;
    downloadUrl: string;
    shareUrl: string;
    iconGlyph: string;
  }) => Promise<{ persistedTo: 'firestore' | 'local' }>;
  currentUser: AppUser | null;
  onOpenAuth: () => void;
  lang: Language;
}

export function ShareAppModal({
  open,
  onClose,
  onPublishApp,
  currentUser,
  onOpenAuth,
  lang,
}: ShareAppModalProps) {
  const t = COPY[lang];
  const [name, setName] = useState('');
  const [developer, setDeveloper] = useState(currentUser?.displayName || '');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AppCategory>('Utility');
  const [platform, setPlatform] = useState<AppPlatform>('Web');
  const [version, setVersion] = useState('v1.0.0');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAppSubmission({
      name,
      developer: developer || currentUser?.displayName || '',
      tagline,
      description,
      category,
      platform,
      version,
      downloadUrl,
      shareUrl,
      iconGlyph: platform === 'Android' ? 'play-circle' : 'terminal',
    });

    if (!validation.valid || !validation.sanitized) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onPublishApp(validation.sanitized);
      setName('');
      setTagline('');
      setDescription('');
      setDownloadUrl('');
      setShareUrl('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-app-modal-title"
    >
      <div className="w-full max-w-lg bg-[#131822] border border-white/10 rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="share-app-modal-title" className="text-lg font-bold text-white">
              {t.shareApp}
            </h2>
            <p className="text-xs text-slate-400">
              {currentUser?.isFirebaseAuthenticated
                ? 'Synced to Cloud Firestore with HTTPS verification.'
                : t.authRequiredNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!currentUser?.isFirebaseAuthenticated && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#0B0E14] border border-white/10 text-xs">
            <span className="text-slate-300">Sign in to publish to Firestore, or save locally now.</span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1.5 font-semibold text-white bg-[#1C2333] hover:bg-[#252E42] rounded-md shrink-0"
            >
              {t.signIn}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="app-name-input" className="block text-xs font-medium text-slate-200">
                App Name
              </label>
              <input
                id="app-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bangla Code Pad"
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
              />
              {errors.name && <p className="text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div className="space-y-1">
              <label htmlFor="app-dev-input" className="block text-xs font-medium text-slate-200">
                Developer
              </label>
              <input
                id="app-dev-input"
                type="text"
                value={developer}
                onChange={(e) => setDeveloper(e.target.value)}
                placeholder="e.g. Habib Labs"
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
              />
              {errors.developer && <p className="text-xs text-rose-400">{errors.developer}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="app-tagline-input" className="block text-xs font-medium text-slate-200">
              Short Tagline
            </label>
            <input
              id="app-tagline-input"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Fast static app built for GitHub Pages"
              className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
            />
            {errors.tagline && <p className="text-xs text-rose-400">{errors.tagline}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="app-platform-select" className="block text-xs font-medium text-slate-200">
                Platform
              </label>
              <select
                id="app-platform-select"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as AppPlatform)}
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white"
              >
                {APP_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="app-category-select" className="block text-xs font-medium text-slate-200">
                Category
              </label>
              <select
                id="app-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as AppCategory)}
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white"
              >
                {APP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="app-version-input" className="block text-xs font-medium text-slate-200">
                Version
              </label>
              <input
                id="app-version-input"
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.0.0"
                className="w-full px-3 py-2 text-sm font-mono bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
              />
              {errors.version && <p className="text-xs text-rose-400">{errors.version}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="app-download-url" className="block text-xs font-medium text-slate-200">
              Download URL (HTTPS only)
            </label>
            <input
              id="app-download-url"
              type="url"
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              placeholder="https://github.com/username/repo/releases/latest"
              className="w-full px-3 py-2 text-sm font-mono bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
            />
            {errors.downloadUrl && <p className="text-xs text-rose-400">{errors.downloadUrl}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="app-share-url" className="block text-xs font-medium text-slate-200">
              Share / Live Demo URL (optional HTTPS)
            </label>
            <input
              id="app-share-url"
              type="url"
              value={shareUrl}
              onChange={(e) => setShareUrl(e.target.value)}
              placeholder="https://username.github.io/my-app/"
              className="w-full px-3 py-2 text-sm font-mono bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
            />
            {errors.shareUrl && <p className="text-xs text-rose-400">{errors.shareUrl}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="app-description-input" className="block text-xs font-medium text-slate-200">
              Description
            </label>
            <textarea
              id="app-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your app does and how users install it..."
              className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
            />
            {errors.description && <p className="text-xs text-rose-400">{errors.description}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-[#1C2333] rounded-lg"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg disabled:opacity-60"
            >
              {submitting ? '...' : t.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
