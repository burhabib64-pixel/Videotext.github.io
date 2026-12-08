import { useState } from 'react';
import {
  Bookmark,
  Box,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FileText,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { APP_SHOWCASE_COVER } from '../data/seedCatalog';
import type { AppListing, AppPlatform, Language } from '../types/media';
import { COPY } from '../utils/i18n';
import {
  APP_PLATFORMS,
  buildAppDownloadManifest,
  formatCompactNumber,
} from '../utils/validators';

interface AppStoreViewProps {
  apps: AppListing[];
  onOpenShareAppModal: () => void;
  onRecordAppDownload: (app: AppListing) => Promise<void>;
  onToggleSave: (app: AppListing) => Promise<void>;
  isSaved: (targetId: string) => boolean;
  lang: Language;
}

function renderAppGlyph(glyph: string) {
  switch (glyph) {
    case 'terminal':
      return <Terminal className="w-5 h-5 text-rose-400" />;
    case 'file-text':
      return <FileText className="w-5 h-5 text-rose-400" />;
    case 'play-circle':
      return <PlayCircle className="w-5 h-5 text-rose-400" />;
    case 'code':
      return <Code2 className="w-5 h-5 text-rose-400" />;
    default:
      return <Box className="w-5 h-5 text-rose-400" />;
  }
}

export function AppStoreView({
  apps,
  onOpenShareAppModal,
  onRecordAppDownload,
  onToggleSave,
  isSaved,
  lang,
}: AppStoreViewProps) {
  const t = COPY[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<'All' | AppPlatform>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const filteredApps = apps.filter((app) => {
    const matchesPlatform = selectedPlatform === 'All' || app.platform === selectedPlatform;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.name.toLowerCase().includes(q) ||
      app.developer.toLowerCase().includes(q) ||
      app.tagline.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q);
    return matchesPlatform && matchesQuery;
  });

  const handleCopyShareLink = async (app: AppListing) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(app.shareUrl);
      }
      setCopiedId(app.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(app.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDownloadManifest = async (app: AppListing) => {
    const manifestJson = buildAppDownloadManifest(app);
    const blob = new Blob([manifestJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${app.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${app.version}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    setDownloadedId(app.id);
    window.setTimeout(() => setDownloadedId(null), 2200);
    await onRecordAppDownload(app);
  };

  return (
    <div className="space-y-10" data-testid="app-store-view">
      {/* Split Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#131822] border border-white/10 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-rose-400">App Store</p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight [text-wrap:balance]">
            {t.appStoreHeroTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {t.appStoreHeroSubtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenShareAppModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.shareApp}</span>
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[220px] bg-[#0B0E14]">
          <img
            src={APP_SHOWCASE_COVER}
            alt="App Store multi-device showcase"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Filters & Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#131822] border border-white/10 rounded-lg">
          <button
            type="button"
            onClick={() => setSelectedPlatform('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedPlatform === 'All'
                ? 'bg-[#E11D48] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.allCategories}
          </button>
          {APP_PLATFORMS.map((platform) => (
            <button
              key={platform}
              type="button"
              onClick={() => setSelectedPlatform(platform)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedPlatform === platform
                  ? 'bg-[#E11D48] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {platform}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <label htmlFor="app-store-search" className="sr-only">
            {t.searchAppsPlaceholder}
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="app-store-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchAppsPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#131822] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>
      </section>

      {/* App Cards Grid */}
      {filteredApps.length === 0 ? (
        <div className="bg-[#131822] border border-white/10 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-300">{t.noAppsFound}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedPlatform('All');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#1C2333] hover:bg-[#252E42] text-white rounded-lg"
          >
            {t.allCategories}
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredApps.map((app) => (
            <article
              key={app.id}
              className="bg-[#131822] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-[#1C2333] border border-white/10 flex items-center justify-center shrink-0">
                      {renderAppGlyph(app.iconGlyph)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white truncate">{app.name}</h2>
                      <p className="text-xs text-slate-400 truncate">
                        {app.developer} · {app.platform}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onToggleSave(app)}
                    aria-label={`Save ${app.name}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors shrink-0"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isSaved(app.id) ? 'fill-current text-rose-400' : ''}`}
                    />
                  </button>
                </div>

                <p className="text-sm font-medium text-slate-200 leading-snug">{app.tagline}</p>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                  {app.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums pt-1">
                  <span>{app.version}</span>
                  <span aria-hidden="true">·</span>
                  <span>{app.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatCompactNumber(app.downloadsCount, lang)} {t.downloads}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-emerald-400 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate font-mono">{app.downloadUrl}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={app.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void onRecordAppDownload(app)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloadApp}</span>
                    <ExternalLink className="w-3 h-3 opacity-80" />
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink(app)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#1C2333] hover:bg-[#252E42] border border-white/10 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {copiedId === app.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === app.id ? t.linkCopied : t.copyAppLink}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDownloadManifest(app)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-transparent hover:bg-white/5 border border-white/10 rounded-lg transition-colors whitespace-nowrap"
                >
                  {downloadedId === app.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <FileJson className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {downloadedId === app.id ? t.downloadedDone : t.downloadManifest}
                  </span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
