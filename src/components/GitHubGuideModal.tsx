import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { FIREBASE_PROJECT_ID } from '../lib/firebase';
import type { Language } from '../types/media';
import { COPY } from '../utils/i18n';

interface GitHubGuideModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

export function GitHubGuideModal({ open, onClose, lang }: GitHubGuideModalProps) {
  if (!open) return null;
  const t = COPY[lang];

  const safeguards =
    lang === 'bn'
      ? [
          {
            title: '১. রিলেটিভ পাথ (base: "./") ও .nojekyll কনফিগারেশন',
            body: 'vite.config.ts-এ base: "./" এবং public/.nojekyll যুক্ত করা আছে, যাতে GitHub Pages-এ সাব-ডিরেক্টরিতে হোস্ট করলেও সব ভিডিও, ছবি এবং স্ক্রিপ্ট নির্ভুলভাবে লোড হয়।',
          },
          {
            title: '২. কোনো গোপন টোকেন বা প্রাইভেট কী নেই (Secret-Free Client)',
            body: 'GitHub Secret Scanning যেন সতর্ক না করে, তাই কোডে কোনো Telegram Bot Token বা Facebook App Secret রাখা হয়নি। শুধু পাবলিক @bot_username ও Firebase পাবলিক ক্লায়েন্ট কনফিগ ব্যবহার করা হয়েছে।',
          },
          {
            title: '৩. HTTPS-অনলি লিঙ্ক স্যানিটাইজেশন (Anti-Phishing / Anti-XSS)',
            body: 'App Store-এ শেয়ার করা প্রতিটি লিঙ্ক কেবল https:// প্রোটোকল অনুমোদন করে। javascript:, data: বা ক্ষতিকর রিডাইরেক্ট লিঙ্ক স্বয়ংক্রিয়ভাবে ব্লক হয়—ফলে Google Safe Browsing বা GitHub-এ ক্ষতিকর হিসেবে ফ্ল্যাগ হবে না।',
          },
          {
            title: '৪. প্রস্তুত GitHub Actions ওয়ার্কফ্লো (.github/workflows/deploy.yml)',
            body: 'রিপোজিটরি GitHub-এ পুশ করে Settings -> Pages -> Source: GitHub Actions নির্বাচন করলেই স্বয়ংক্রিয়ভাবে বিল্ড ও লাইভ হয়ে যাবে। এরপর Firebase Console-এ আপনার github.io ডোমেইনটি Authorized Domains-এ যোগ করুন।',
          },
        ]
      : [
          {
            title: '1. Relative Base Path (base: "./") & .nojekyll Included',
            body: 'vite.config.ts sets base: "./" and public/.nojekyll is bundled so assets, MP4 clips, and scripts resolve cleanly on https://<user>.github.io/<repo>/.',
          },
          {
            title: '2. Zero Exposed Secrets (GitHub Secret-Scan Safe)',
            body: 'No Telegram Bot Tokens or Facebook App Secrets exist in client code. Telegram uses the public @bot_username widget and Firebase uses standard public client config protected by Firestore Security Rules.',
          },
          {
            title: '3. Strict HTTPS Link Sanitization (Anti-XSS / Safe Browsing)',
            body: 'All App Store links enforce https:// and reject javascript:, data:, or obfuscated redirects so browsers and GitHub Pages never flag the site as deceptive or harmful.',
          },
          {
            title: '4. Ready-to-Run GitHub Actions Workflow',
            body: 'Push this repository to GitHub, select Settings -> Pages -> GitHub Actions, and add your *.github.io domain to Firebase Authentication Authorized Domains.',
          },
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="github-guide-title"
    >
      <div className="w-full max-w-2xl bg-[#131822] border border-white/10 rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>GitHub Pages Verified Architecture</span>
            </div>
            <h2 id="github-guide-title" className="text-xl font-bold text-white">
              {t.githubGuideTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {t.githubGuideSubtitle}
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

        <div className="space-y-3">
          {safeguards.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-lg bg-[#0B0E14] border border-white/10 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pl-6">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-white/10 text-xs text-slate-300 space-y-2">
          <p className="font-semibold text-white">
            {lang === 'bn'
              ? 'Google "Deceptive site / প্রতারক" সতর্কতা সরানোর উপায়:'
              : 'How to clear a Google Safe Browsing "Deceptive site" warning:'}
          </p>
          <p className="text-slate-300 leading-relaxed">
            {lang === 'bn'
              ? '১) নতুন github.io ডোমেইনে লগইন ও ডাউনলোড বাটন থাকলে Google স্বয়ংক্রিয়ভাবে সতর্কতা দেখাতে পারে। ২) আপনার আপডেট করা কোড পুশ করার পর Google Search Console-এ সাইট verify করে Security Issues -> Request a review দিন অথবা safebrowsing.google.com/safebrowsing/report_error/ থেকে False Positive রিপোর্ট করুন।'
              : '1) New github.io subdomains with sign-in and download buttons are sometimes auto-flagged by heuristic scanners. 2) After pushing this updated build (with Privacy Policy, verified HTTPS links, and zero 404 downloads), verify your URL in Google Search Console -> Security Issues -> Request a review, or submit a false-positive appeal at safebrowsing.google.com/safebrowsing/report_error/.'}
          </p>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-white/10 text-xs text-slate-300 font-mono space-y-1">
          <p className="text-slate-400">Firebase Project ID: {FIREBASE_PROJECT_ID}</p>
          <p>git init && git add . && git commit -m &quot;Deploy StreamHarbor&quot;</p>
          <p>git push -u origin main</p>
        </div>

        <div className="flex justify-end">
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
