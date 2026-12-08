import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Mail, MessageCircle, ShieldAlert, Users, X } from 'lucide-react';
import { FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID } from '../lib/firebase';
import type { Language, TelegramSessionUser } from '../types/media';
import { COPY } from '../utils/i18n';
import { validateTelegramBotUsername } from '../utils/validators';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSignInGoogle: () => Promise<boolean>;
  onSignInFacebook: () => Promise<boolean>;
  onCompleteTelegramLogin: (user: TelegramSessionUser) => void;
  authError: string | null;
  onClearError: () => void;
  lang: Language;
}

declare global {
  interface Window {
    onStreamHarborTelegramAuth?: (user: TelegramSessionUser) => void;
  }
}

export function AuthModal({
  open,
  onClose,
  onSignInGoogle,
  onSignInFacebook,
  onCompleteTelegramLogin,
  authError,
  onClearError,
  lang,
}: AuthModalProps) {
  const t = COPY[lang];
  const [busyProvider, setBusyProvider] = useState<'google' | 'facebook' | null>(null);
  const [showTelegramPanel, setShowTelegramPanel] = useState(false);
  const [botUsernameInput, setBotUsernameInput] = useState('');
  const [botError, setBotError] = useState<string | null>(null);
  const [widgetLoadedForBot, setWidgetLoadedForBot] = useState<string | null>(null);
  const widgetContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.onStreamHarborTelegramAuth = (tgUser: TelegramSessionUser) => {
      onCompleteTelegramLogin(tgUser);
      onClose();
    };
    return () => {
      delete window.onStreamHarborTelegramAuth;
    };
  }, [onCompleteTelegramLogin, onClose]);

  useEffect(() => {
    if (!widgetLoadedForBot || !widgetContainerRef.current) return;
    const container = widgetContainerRef.current;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.setAttribute('data-telegram-login', widgetLoadedForBot);
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '8');
    script.setAttribute('data-request-access', 'write');
    script.setAttribute('data-onauth', 'onStreamHarborTelegramAuth(user)');
    container.appendChild(script);
  }, [widgetLoadedForBot]);

  if (!open) return null;

  const handleGoogle = async () => {
    setBusyProvider('google');
    const ok = await onSignInGoogle();
    setBusyProvider(null);
    if (ok) onClose();
  };

  const handleFacebook = async () => {
    setBusyProvider('facebook');
    const ok = await onSignInFacebook();
    setBusyProvider(null);
    if (ok) onClose();
  };

  const handleLaunchTelegramWidget = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateTelegramBotUsername(botUsernameInput);
    if (!check.valid || !check.normalized) {
      setBotError(check.error || 'Invalid username');
      return;
    }
    setBotError(null);
    setWidgetLoadedForBot(check.normalized);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-[#131822] border border-white/10 rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="auth-modal-title" className="text-lg font-bold text-white">
              {t.authModalTitle}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">{t.authModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClearError();
              onClose();
            }}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {authError && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-rose-300">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Authentication Notice</span>
            </div>
            <p className="leading-relaxed break-words">{authError}</p>
          </div>
        )}

        <div className="p-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-[11px] text-slate-300 leading-relaxed">
          {lang === 'bn'
            ? `নিরাপদ OAuth: এই সাইট কোনো পাসওয়ার্ড সংগ্রহ করে না। সাইন-ইন সরাসরি অফিসিয়াল Firebase (${FIREBASE_AUTH_DOMAIN}) ও Telegram-এর মাধ্যমে হয়।`
            : `Official OAuth only: this site never collects passwords. Sign-in delegates directly to Firebase (${FIREBASE_AUTH_DOMAIN}) and Telegram.`}
        </div>

        <div className="space-y-3">
          {/* Provider 1: Gmail / Google */}
          <button
            type="button"
            onClick={() => void handleGoogle()}
            disabled={busyProvider !== null}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-60"
          >
            <Mail className="w-4 h-4 text-rose-600" />
            <span>{busyProvider === 'google' ? '...' : t.continueGoogle}</span>
          </button>

          {/* Provider 2: Facebook */}
          <button
            type="button"
            onClick={() => void handleFacebook()}
            disabled={busyProvider !== null}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-white bg-[#1877F2] hover:bg-[#166FE5] rounded-lg transition-colors disabled:opacity-60"
          >
            <Users className="w-4 h-4" />
            <span>{busyProvider === 'facebook' ? '...' : t.continueFacebook}</span>
          </button>

          {/* Provider 3: Telegram */}
          <button
            type="button"
            onClick={() => setShowTelegramPanel((prev) => !prev)}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-white bg-[#229ED9] hover:bg-[#1D8EC4] rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.continueTelegram}</span>
          </button>
        </div>

        {showTelegramPanel && (
          <form
            onSubmit={handleLaunchTelegramWidget}
            className="p-4 rounded-lg bg-[#0B0E14] border border-white/10 space-y-3"
          >
            <div className="space-y-1">
              <label htmlFor="telegram-bot-input" className="block text-xs font-medium text-slate-200">
                {t.telegramBotLabel}
              </label>
              <input
                id="telegram-bot-input"
                type="text"
                value={botUsernameInput}
                onChange={(e) => setBotUsernameInput(e.target.value)}
                placeholder="e.g. streamharbor_auth_bot"
                className="w-full px-3 py-2 text-sm bg-[#131822] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-[#229ED9]"
              />
              <p className="text-[11px] text-slate-400 leading-relaxed">{t.telegramBotHint}</p>
            </div>

            {botError && <p className="text-xs text-rose-400">{botError}</p>}

            <button
              type="submit"
              className="w-full px-3 py-2 text-xs font-semibold text-white bg-[#229ED9] hover:bg-[#1D8EC4] rounded-lg transition-colors"
            >
              {t.telegramConnectBtn}
            </button>

            {widgetLoadedForBot && (
              <div className="pt-2 space-y-2 border-t border-white/10">
                <p className="text-[11px] text-slate-400">
                  Widget target: <span className="font-mono text-slate-200">@{widgetLoadedForBot}</span>
                </p>
                <div ref={widgetContainerRef} className="min-h-[44px] flex items-center justify-center" />
              </div>
            )}
          </form>
        )}

        {/* Firebase Console Setup Helper for Facebook / GitHub Pages Domain */}
        <div className="pt-3 border-t border-white/10 text-[11px] text-slate-400 space-y-1.5 leading-relaxed">
          <p className="font-medium text-slate-300">Firebase Auth Console Notes:</p>
          <p>
            Project: <span className="font-mono text-slate-200">{FIREBASE_PROJECT_ID}</span> · Auth
            Domain: <span className="font-mono text-slate-200">{FIREBASE_AUTH_DOMAIN}</span>
          </p>
          <p>
            Enable Google & Facebook in Firebase Console → Authentication → Sign-in method, and
            add your <span className="font-mono text-slate-200">*.github.io</span> domain under
            Authorized Domains.
          </p>
          <a
            href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-rose-400 hover:underline"
          >
            <span>Open Firebase Auth Providers</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
