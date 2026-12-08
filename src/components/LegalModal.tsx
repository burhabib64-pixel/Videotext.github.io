import { ShieldCheck, X } from 'lucide-react';
import { FIREBASE_AUTH_DOMAIN } from '../lib/firebase';
import type { Language } from '../types/media';
import { COPY } from '../utils/i18n';

interface LegalModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

export function LegalModal({ open, onClose, lang }: LegalModalProps) {
  if (!open) return null;
  const t = COPY[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="w-full max-w-xl bg-[#131822] border border-white/10 rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Privacy &amp; Safety Transparency</span>
            </div>
            <h2 id="legal-modal-title" className="text-lg font-bold text-white">
              {lang === 'bn'
                ? 'প্রাইভেসি পলিসি ও ব্যবহারের শর্তাবলী'
                : 'Privacy Policy & Terms of Use'}
            </h2>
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

        <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p>
            {lang === 'bn'
              ? `StreamHarbor একটি স্বাধীন ও ওপেন-সোর্স ক্রিয়েটর মিডিয়া ও লিঙ্ক শেয়ারিং অ্যাপ। এই ওয়েবসাইটটি নিজে কোনো ব্যবহারকারীর পাসওয়ার্ড সংগ্রহ বা সংরক্ষণ করে না। লগইন সম্পূর্ণভাবে অফিসিয়াল Firebase OAuth (${FIREBASE_AUTH_DOMAIN}) এবং Telegram-এর অফিসিয়াল উইজেটের মাধ্যমে সম্পন্ন হয়।`
              : `StreamHarbor is an independent open-source creator media and link-sharing application. This site never collects or stores user passwords directly. Sign-in is delegated exclusively to official Firebase OAuth (${FIREBASE_AUTH_DOMAIN}) and Telegram's official widget.`}
          </p>
          <p>
            {lang === 'bn'
              ? 'শেয়ার করা প্রতিটি অ্যাপ ও ভিডিও লিঙ্ক অবশ্যই যাচাইকৃত HTTPS (https://) হতে হবে এবং কোনো অননুমোদিত বা ক্ষতিকর প্রোটোকল অনুমোদিত নয়। আপনি আপনার সংরক্ষিত আইটেম যেকোনো সময় মুছে ফেলতে পারেন।'
              : 'All shared app and video links enforce verified HTTPS (https://) URLs and block executable or deceptive protocols. Users can remove their saved items or sign out at any time.'}
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
