import { useState } from 'react';
import { X } from 'lucide-react';
import type { AppUser, Language, VideoCategory } from '../types/media';
import { COPY } from '../utils/i18n';
import { VIDEO_CATEGORIES, validateVideoSubmission } from '../utils/validators';

interface PublishVideoModalProps {
  open: boolean;
  onClose: () => void;
  onPublishVideo: (payload: {
    title: string;
    description: string;
    category: VideoCategory;
    videoUrl: string;
    thumbnailUrl: string;
    duration: string;
    authorName: string;
  }) => Promise<{ persistedTo: 'firestore' | 'local' }>;
  currentUser: AppUser | null;
  onOpenAuth: () => void;
  lang: Language;
}

export function PublishVideoModal({
  open,
  onClose,
  onPublishVideo,
  currentUser,
  onOpenAuth,
  lang,
}: PublishVideoModalProps) {
  const t = COPY[lang];
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState(currentUser?.displayName || '');
  const [category, setCategory] = useState<VideoCategory>('Tutorial');
  const [videoUrl, setVideoUrl] = useState('./media/studio-workflow.mp4');
  const [duration, setDuration] = useState('0:06');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateVideoSubmission({
      title,
      description,
      category,
      videoUrl,
      duration,
      authorName: authorName || currentUser?.displayName || '',
    });

    if (!validation.valid || !validation.sanitized) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onPublishVideo(validation.sanitized);
      setTitle('');
      setDescription('');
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
      aria-labelledby="publish-video-modal-title"
    >
      <div className="w-full max-w-lg bg-[#131822] border border-white/10 rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="publish-video-modal-title" className="text-lg font-bold text-white">
              {t.uploadVideo}
            </h2>
            <p className="text-xs text-slate-400">
              {currentUser?.isFirebaseAuthenticated
                ? 'Synced to Cloud Firestore.'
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
            <span className="text-slate-300">Sign in to sync globally, or save locally now.</span>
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
          <div className="space-y-1">
            <label htmlFor="video-title-input" className="block text-xs font-medium text-slate-200">
              Video Title
            </label>
            <input
              id="video-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deploy Vite App to GitHub Pages"
              className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
            />
            {errors.title && <p className="text-xs text-rose-400">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="video-author-input" className="block text-xs font-medium text-slate-200">
                Creator
              </label>
              <input
                id="video-author-input"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Creator name"
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
              />
              {errors.authorName && <p className="text-xs text-rose-400">{errors.authorName}</p>}
            </div>

            <div className="space-y-1">
              <label htmlFor="video-category-select" className="block text-xs font-medium text-slate-200">
                Category
              </label>
              <select
                id="video-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as VideoCategory)}
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-white/10 rounded-lg text-white"
              >
                {VIDEO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="video-duration-input" className="block text-xs font-medium text-slate-200">
                Duration (mm:ss)
              </label>
              <input
                id="video-duration-input"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="04:15"
                className="w-full px-3 py-2 text-sm font-mono bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
              />
              {errors.duration && <p className="text-xs text-rose-400">{errors.duration}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="video-url-input" className="block text-xs font-medium text-slate-200">
              Video MP4/WebM URL (HTTPS or ./media/*.mp4)
            </label>
            <input
              id="video-url-input"
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://example.com/video.mp4"
              className="w-full px-3 py-2 text-sm font-mono bg-[#0B0E14] border border-white/10 rounded-lg text-white focus:outline-none focus:border-rose-500"
            />
            {errors.videoUrl && <p className="text-xs text-rose-400">{errors.videoUrl}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="video-description-input" className="block text-xs font-medium text-slate-200">
              Description
            </label>
            <textarea
              id="video-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize the video content..."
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
