import { useEffect, useState } from 'react';
import { LogOut, UserCheck } from 'lucide-react';
import { AppStoreView } from './components/AppStoreView';
import { AuthModal } from './components/AuthModal';
import { GitHubGuideModal } from './components/GitHubGuideModal';
import { LegalModal } from './components/LegalModal';
import { PublishVideoModal } from './components/PublishVideoModal';
import { SavedView } from './components/SavedView';
import { ShareAppModal } from './components/ShareAppModal';
import { VideoTheater } from './components/VideoTheater';
import { useAuthAndCatalog } from './hooks/useAuthAndCatalog';
import type { AppListing, Language, VideoItem } from './types/media';
import { COPY } from './utils/i18n';

type ActiveSection = 'videos' | 'app-store' | 'saved';

export default function App() {
  const {
    currentUser,
    authError,
    setAuthError,
    loadingCatalog,
    videos,
    apps,
    savedItems,
    signInGoogle,
    signInFacebook,
    completeTelegramLogin,
    logout,
    publishApp,
    publishVideo,
    incrementVideoMetric,
    incrementAppDownload,
    toggleSaveItem,
  } = useAuthAndCatalog();

  const [lang, setLang] = useState<Language>('bn');
  const [activeSection, setActiveSection] = useState<ActiveSection>('videos');
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [shareAppModalOpen, setShareAppModalOpen] = useState(false);
  const [publishVideoModalOpen, setPublishVideoModalOpen] = useState(false);
  const [githubGuideOpen, setGithubGuideOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = COPY[lang];

  // Support hash deep-links safely without breaking GitHub Pages subpaths
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#app-store') {
      setActiveSection('app-store');
    } else if (hash.startsWith('#video=')) {
      const id = decodeURIComponent(hash.replace('#video=', ''));
      setSelectedVideoId(id);
      setActiveSection('videos');
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  };

  const activeVideo =
    videos.find((v) => v.id === selectedVideoId) || videos[0];

  const isSaved = (targetId: string) =>
    savedItems.some((item) => item.targetId === targetId);

  const handleDownloadVideo = async (video: VideoItem) => {
    const safeFilename = `${video.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'streamharbor-video'}.mp4`;

    try {
      const res = await fetch(video.videoUrl);
      if (!res.ok) throw new Error('Fetch failed');
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = safeFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      const a = document.createElement('a');
      a.href = video.videoUrl;
      a.download = safeFilename;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    await incrementVideoMetric(video, 'downloadsCount');
    showToast(`${t.downloadedDone}: ${video.title}`);
  };

  const handleLikeVideo = async (video: VideoItem) => {
    await incrementVideoMetric(video, 'likesCount');
  };

  const handleSelectVideo = (video: VideoItem) => {
    setSelectedVideoId(video.id);
    setActiveSection('videos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordAppDownload = async (app: AppListing) => {
    await incrementAppDownload(app);
    showToast(`${t.downloadedDone}: ${app.name}`);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F4F6FA] flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#0B0E14]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('videos')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 font-display"
          >
            StreamHarbor
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveSection('videos')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeSection === 'videos'
                  ? 'text-white border-[#E11D48]'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              {t.navVideos}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('app-store')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeSection === 'app-store'
                  ? 'text-white border-[#E11D48]'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              App Store
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('saved')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeSection === 'saved'
                  ? 'text-white border-[#E11D48]'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              {t.navSaved}
            </button>
            <button
              type="button"
              onClick={() => setGithubGuideOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-400 hover:text-white transition-colors"
            >
              {t.navGitHubGuide}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={() => void logout()}
                aria-label={`${currentUser.displayName} - ${t.signOut}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#131822] hover:bg-[#1C2333] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="max-w-[120px] truncate">{currentUser.displayName}</span>
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {t.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip (non-sticky so sticky height stays < 15% of viewport) */}
      <div className="md:hidden border-b border-white/10 bg-[#131822]">
        <div className="max-w-7xl mx-auto px-4 py-1 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveSection('videos')}
            className={`whitespace-nowrap shrink-0 py-3 px-1 min-h-[44px] ${
              activeSection === 'videos' ? 'text-rose-400 font-semibold' : 'text-slate-300'
            }`}
          >
            {t.navVideos}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('app-store')}
            className={`whitespace-nowrap shrink-0 py-3 px-1 min-h-[44px] ${
              activeSection === 'app-store' ? 'text-rose-400 font-semibold' : 'text-slate-300'
            }`}
          >
            App Store
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('saved')}
            className={`whitespace-nowrap shrink-0 py-3 px-1 min-h-[44px] ${
              activeSection === 'saved' ? 'text-rose-400 font-semibold' : 'text-slate-300'
            }`}
          >
            {t.navSaved}
          </button>
          <button
            type="button"
            onClick={() => setGithubGuideOpen(true)}
            className="whitespace-nowrap shrink-0 py-3 px-1 min-h-[44px] text-slate-300"
          >
            {t.navGitHubGuide}
          </button>
        </div>
      </div>

      {/* Workspace Language & Context Bar */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          {currentUser ? (
            <span>
              {currentUser.displayName} · {currentUser.provider.toUpperCase()}
            </span>
          ) : (
            <span>Firebase + Google / Facebook / Telegram Ready</span>
          )}
        </div>
        <div className="flex items-center gap-1 p-0.5 bg-[#131822] border border-white/10 rounded-lg">
          <button
            type="button"
            onClick={() => setLang('bn')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              lang === 'bn' ? 'bg-[#1C2333] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              lang === 'en' ? 'bg-[#1C2333] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        {activeSection === 'videos' && activeVideo && (
          <VideoTheater
            videos={videos}
            activeVideo={activeVideo}
            onSelectVideo={handleSelectVideo}
            onDownloadVideo={handleDownloadVideo}
            onLikeVideo={handleLikeVideo}
            onToggleSave={(video) => toggleSaveItem('video', video.id, video.title)}
            isSaved={isSaved}
            onOpenPublishModal={() => setPublishVideoModalOpen(true)}
            onOpenAppStore={() => setActiveSection('app-store')}
            lang={lang}
            loading={loadingCatalog}
          />
        )}

        {activeSection === 'app-store' && (
          <AppStoreView
            apps={apps}
            onOpenShareAppModal={() => setShareAppModalOpen(true)}
            onRecordAppDownload={handleRecordAppDownload}
            onToggleSave={(app) => toggleSaveItem('app', app.id, app.name)}
            isSaved={isSaved}
            lang={lang}
          />
        )}

        {activeSection === 'saved' && (
          <SavedView
            savedItems={savedItems}
            videos={videos}
            apps={apps}
            onPlayVideo={handleSelectVideo}
            onDownloadVideo={handleDownloadVideo}
            onRemoveSaved={toggleSaveItem}
            onGoVideos={() => setActiveSection('videos')}
            onGoAppStore={() => setActiveSection('app-store')}
            lang={lang}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>StreamHarbor · GitHub Pages Ready · Verified HTTPS Links</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('app-store')}
              className="hover:text-slate-300 transition-colors"
            >
              App Store
            </button>
            <button
              type="button"
              onClick={() => setGithubGuideOpen(true)}
              className="hover:text-slate-300 transition-colors"
            >
              {t.navGitHubGuide}
            </button>
            <button
              type="button"
              onClick={() => setLegalOpen(true)}
              className="hover:text-slate-300 transition-colors"
            >
              {lang === 'bn' ? 'প্রাইভেসি ও শর্তাবলী' : 'Privacy & Terms'}
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 text-xs font-medium text-white bg-[#131822] border border-white/15 rounded-lg shadow-xl"
        >
          {toastMessage}
        </div>
      )}

      {/* Modals */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSignInGoogle={signInGoogle}
        onSignInFacebook={signInFacebook}
        onCompleteTelegramLogin={completeTelegramLogin}
        authError={authError}
        onClearError={() => setAuthError(null)}
        lang={lang}
      />

      <ShareAppModal
        open={shareAppModalOpen}
        onClose={() => setShareAppModalOpen(false)}
        onPublishApp={async (payload) => {
          const res = await publishApp(payload);
          showToast(
            res.persistedTo === 'firestore'
              ? `${payload.name} published to Cloud Firestore`
              : `${payload.name} saved to App Store`
          );
          return res;
        }}
        currentUser={currentUser}
        onOpenAuth={() => {
          setShareAppModalOpen(false);
          setAuthModalOpen(true);
        }}
        lang={lang}
      />

      <PublishVideoModal
        open={publishVideoModalOpen}
        onClose={() => setPublishVideoModalOpen(false)}
        onPublishVideo={async (payload) => {
          const res = await publishVideo(payload);
          showToast(
            res.persistedTo === 'firestore'
              ? `${payload.title} published to Cloud Firestore`
              : `${payload.title} added to Video Hub`
          );
          return res;
        }}
        currentUser={currentUser}
        onOpenAuth={() => {
          setPublishVideoModalOpen(false);
          setAuthModalOpen(true);
        }}
        lang={lang}
      />

      <GitHubGuideModal
        open={githubGuideOpen}
        onClose={() => setGithubGuideOpen(false)}
        lang={lang}
      />

      <LegalModal
        open={legalOpen}
        onClose={() => setLegalOpen(false)}
        lang={lang}
      />
    </div>
  );
}
