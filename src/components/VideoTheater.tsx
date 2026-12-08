import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Download,
  Heart,
  Maximize2,
  Pause,
  Play,
  Plus,
  Search,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Language, VideoCategory, VideoItem } from '../types/media';
import { COPY } from '../utils/i18n';
import { formatCompactNumber, formatMediaTime, VIDEO_CATEGORIES } from '../utils/validators';

interface VideoTheaterProps {
  videos: VideoItem[];
  activeVideo: VideoItem;
  onSelectVideo: (video: VideoItem) => void;
  onDownloadVideo: (video: VideoItem) => Promise<void>;
  onLikeVideo: (video: VideoItem) => Promise<void>;
  onToggleSave: (video: VideoItem) => Promise<void>;
  isSaved: (targetId: string) => boolean;
  onOpenPublishModal: () => void;
  onOpenAppStore: () => void;
  lang: Language;
  loading: boolean;
}

const SPEED_OPTIONS = [0.5, 1, 1.25, 1.5, 2] as const;

export function VideoTheater({
  videos,
  activeVideo,
  onSelectVideo,
  onDownloadVideo,
  onLikeVideo,
  onToggleSave,
  isSaved,
  onOpenPublishModal,
  onOpenAppStore,
  lang,
  loading,
}: VideoTheaterProps) {
  const t = COPY[lang];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'done'>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | VideoCategory>('All');
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDurationSec(0);
    setVideoError(false);
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
      videoRef.current.load();
    }
  }, [activeVideo.id, activeVideo.videoUrl, playbackRate]);

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleDownloadClick = async () => {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    try {
      await onDownloadVideo(activeVideo);
      setDownloadState('done');
      window.setTimeout(() => setDownloadState('idle'), 2400);
    } catch {
      setDownloadState('idle');
    }
  };

  const handleShareClick = async (video: VideoItem) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#video=${encodeURIComponent(video.id)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedId(video.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(video.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleLikeClick = async () => {
    if (likedIds[activeVideo.id]) return;
    setLikedIds((prev) => ({ ...prev, [activeVideo.id]: true }));
    await onLikeVideo(activeVideo);
  };

  const filteredVideos = videos.filter((v) => {
    const matchesCat = selectedCategory === 'All' || v.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.authorName.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const upNextVideos = videos.filter((v) => v.id !== activeVideo.id);
  const activeSaved = isSaved(activeVideo.id);

  return (
    <div className="space-y-6">
      {/* Hero / Workspace Intro Strip */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-rose-400 tracking-wide">
            {t.nowPlaying}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            {t.videoHeroTitle}
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            {t.videoHeroSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAppStore}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-[#1C2333] hover:bg-[#252E42] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            App Store
          </button>
          <button
            type="button"
            onClick={onOpenPublishModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.uploadVideo}</span>
          </button>
        </div>
      </section>

      {/* Main Theater Player + Queue */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Video Frame */}
          <div className="bg-[#131822] border border-white/10 rounded-xl overflow-hidden">
            <div className="relative aspect-video bg-black group">
              {videoError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#131822] to-[#0B0E14]">
                  <p className="text-sm font-medium text-slate-200">{activeVideo.title}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Stream unavailable in current preview. Download file directly below.
                  </p>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  src={activeVideo.videoUrl}
                  poster={activeVideo.thumbnailUrl || undefined}
                  playsInline
                  preload="metadata"
                  onClick={togglePlay}
                  onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
                  onLoadedMetadata={() => setDurationSec(videoRef.current?.duration || 0)}
                  onEnded={() => setIsPlaying(false)}
                  onError={() => setVideoError(true)}
                  className="w-full h-full object-cover cursor-pointer"
                />
              )}

              {!isPlaying && !videoError && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play video"
                  className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
                >
                  <span className="w-16 h-16 rounded-full bg-[#E11D48] text-white flex items-center justify-center shadow-lg">
                    <Play className="w-7 h-7 ml-0.5 fill-current" />
                  </span>
                </button>
              )}
            </div>

            {/* Custom Controls Bar */}
            <div className="px-4 py-3 bg-[#131822] border-t border-white/10 space-y-2.5">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  aria-label="Seek video timeline"
                  min={0}
                  max={durationSec || 6}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full accent-[#E11D48] cursor-pointer h-1.5"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    className="p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    className="p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <span className="text-xs font-mono tabular-nums text-slate-300 ml-1">
                    {formatMediaTime(currentTime)} / {durationSec > 0 ? formatMediaTime(durationSec) : activeVideo.duration}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="playback-speed" className="sr-only">
                    Playback speed
                  </label>
                  <select
                    id="playback-speed"
                    value={playbackRate}
                    onChange={(e) => handleSpeedChange(Number(e.target.value))}
                    className="bg-[#1C2333] border border-white/10 text-xs font-mono tabular-nums text-slate-200 rounded-md px-2 py-1.5"
                  >
                    {SPEED_OPTIONS.map((spd) => (
                      <option key={spd} value={spd}>
                        {spd}x
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    aria-label="Fullscreen video"
                    className="p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Video Details & Primary Actions */}
          <div className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {activeVideo.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                <span className="text-slate-200 font-medium">{activeVideo.authorName}</span>
                <span aria-hidden="true">·</span>
                <span>{activeVideo.category}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatCompactNumber(activeVideo.viewsCount, lang)} {t.views}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatCompactNumber(activeVideo.downloadsCount, lang)} {t.downloads}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadClick}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {downloadState === 'done' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {downloadState === 'downloading'
                    ? t.downloading
                    : downloadState === 'done'
                    ? t.downloadedDone
                    : t.downloadVideo}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLikeClick}
                aria-label={`${t.likeVideo} ${activeVideo.title}`}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  likedIds[activeVideo.id]
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-[#131822] border-white/10 text-slate-200 hover:bg-[#1C2333]'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span className="tabular-nums">
                  {formatCompactNumber(activeVideo.likesCount, lang)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void onToggleSave(activeVideo)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  activeSaved
                    ? 'bg-white/10 border-white/25 text-white'
                    : 'bg-[#131822] border-white/10 text-slate-200 hover:bg-[#1C2333]'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{activeSaved ? t.savedItem : t.saveItem}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareClick(activeVideo)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#131822] border border-white/10 text-slate-200 hover:bg-[#1C2333] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === activeVideo.id ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                <span>{copiedId === activeVideo.id ? t.linkCopied : t.shareLink}</span>
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed pt-2 border-t border-white/10">
              {activeVideo.description}
            </p>
          </div>
        </div>

        {/* Up Next Queue */}
        <aside className="lg:col-span-4 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 tracking-tight">
            {t.upNext}
          </h3>
          <div className="space-y-3">
            {upNextVideos.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectVideo(item)}
                className="w-full text-left flex gap-3 p-2.5 rounded-xl bg-[#131822] hover:bg-[#1C2333] border border-white/10 transition-colors group"
              >
                <div className="relative w-36 aspect-video rounded-lg overflow-hidden bg-[#0B0E14] shrink-0">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                      <Play className="w-5 h-5 text-slate-400" />
                    </div>
                  )}
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 text-[11px] font-mono tabular-nums bg-black/80 text-white rounded">
                    {item.duration}
                  </span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-semibold text-white line-clamp-2 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {item.authorName} · {item.category}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {formatCompactNumber(item.viewsCount, lang)} {t.views}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </aside>
      </section>

      {/* Catalog Filter & Grid */}
      <section className="space-y-6 pt-6 border-t border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#131822] border border-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-[#E11D48] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.allCategories}
            </button>
            {VIDEO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#E11D48] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="video-search" className="sr-only">
              {t.searchVideosPlaceholder}
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="video-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchVideosPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#131822] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="bg-[#131822] border border-white/10 rounded-xl p-3 space-y-3 animate-pulse">
                <div className="aspect-video bg-white/5 rounded-lg" />
                <div className="h-4 bg-white/5 rounded w-3/4" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="bg-[#131822] border border-white/10 rounded-xl p-10 text-center space-y-3">
            <p className="text-sm text-slate-300">{t.noVideosFound}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#1C2333] hover:bg-[#252E42] text-white rounded-lg"
            >
              {t.allCategories}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredVideos.map((video) => (
              <article
                key={video.id}
                className="bg-[#131822] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  className="text-left group block w-full"
                >
                  <div className="relative aspect-video bg-[#0B0E14] overflow-hidden">
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
                        <Play className="w-8 h-8 text-slate-400" />
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[11px] font-mono tabular-nums bg-black/80 text-white rounded">
                      {video.duration}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug group-hover:text-rose-400 transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">
                      {video.authorName} · {video.category}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatCompactNumber(video.viewsCount, lang)} {t.views} ·{' '}
                      {formatCompactNumber(video.downloadsCount, lang)} {t.downloads}
                    </p>
                  </div>
                </button>
                <div className="px-4 pb-3.5 pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void onDownloadVideo(video)}
                    aria-label={`Download ${video.title}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-rose-400 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloadVideo}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onToggleSave(video)}
                    aria-label={`Save ${video.title}`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved(video.id) ? 'fill-current text-rose-400' : ''}`} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
