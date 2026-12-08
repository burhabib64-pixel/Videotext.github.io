import { Bookmark, Download, ExternalLink, Play } from 'lucide-react';
import type { AppListing, Language, SavedItem, VideoItem } from '../types/media';
import { COPY } from '../utils/i18n';

interface SavedViewProps {
  savedItems: SavedItem[];
  videos: VideoItem[];
  apps: AppListing[];
  onPlayVideo: (video: VideoItem) => void;
  onDownloadVideo: (video: VideoItem) => Promise<void>;
  onRemoveSaved: (itemType: 'video' | 'app', targetId: string, title: string) => Promise<void>;
  onGoVideos: () => void;
  onGoAppStore: () => void;
  lang: Language;
}

export function SavedView({
  savedItems,
  videos,
  apps,
  onPlayVideo,
  onDownloadVideo,
  onRemoveSaved,
  onGoVideos,
  onGoAppStore,
  lang,
}: SavedViewProps) {
  const t = COPY[lang];

  if (savedItems.length === 0) {
    return (
      <div className="bg-[#131822] border border-white/10 rounded-xl p-12 text-center space-y-4">
        <Bookmark className="w-8 h-8 text-slate-500 mx-auto" />
        <p className="text-sm text-slate-300">{t.noSavedFound}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoVideos}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg"
          >
            {t.exploreVideos}
          </button>
          <button
            type="button"
            onClick={onGoAppStore}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1C2333] hover:bg-[#252E42] border border-white/10 rounded-lg"
          >
            App Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">{t.navSaved}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {savedItems.map((saved) => {
          if (saved.itemType === 'video') {
            const video = videos.find((v) => v.id === saved.targetId);
            if (!video) return null;
            return (
              <div
                key={saved.id}
                className="bg-[#131822] border border-white/10 rounded-xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-xs text-rose-400 font-medium">Video</p>
                  <h2 className="text-base font-semibold text-white line-clamp-2">{video.title}</h2>
                  <p className="text-xs text-slate-400">
                    {video.authorName} · {video.duration}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPlayVideo(video)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Play</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDownloadVideo(video)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1C2333] rounded-lg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>MP4</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onRemoveSaved('video', video.id, video.title)}
                    aria-label={`Remove ${video.title} from saved`}
                    className="p-1.5 text-rose-400 hover:bg-white/5 rounded-lg"
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>
            );
          }

          const app = apps.find((a) => a.id === saved.targetId);
          if (!app) return null;
          return (
            <div
              key={saved.id}
              className="bg-[#131822] border border-white/10 rounded-xl p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-emerald-400 font-medium">App Store</p>
                <h2 className="text-base font-semibold text-white">{app.name}</h2>
                <p className="text-xs text-slate-400">
                  {app.developer} · {app.version}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                <a
                  href={app.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadApp}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => void onRemoveSaved('app', app.id, app.name)}
                  aria-label={`Remove ${app.name} from saved`}
                  className="p-1.5 text-rose-400 hover:bg-white/5 rounded-lg"
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
