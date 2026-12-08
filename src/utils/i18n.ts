import type { Language } from '../types/media';

export const COPY: Record<
  Language,
  {
    navVideos: string;
    navAppStore: string;
    navSaved: string;
    navGitHubGuide: string;
    signIn: string;
    signOut: string;
    account: string;
    uploadVideo: string;
    shareApp: string;
    searchVideosPlaceholder: string;
    searchAppsPlaceholder: string;
    allCategories: string;
    nowPlaying: string;
    downloadVideo: string;
    downloading: string;
    downloadedDone: string;
    saveItem: string;
    savedItem: string;
    shareLink: string;
    linkCopied: string;
    views: string;
    downloads: string;
    likes: string;
    likeVideo: string;
    upNext: string;
    noVideosFound: string;
    noAppsFound: string;
    noSavedFound: string;
    exploreVideos: string;
    openAppStore: string;
    appStoreHeroTitle: string;
    appStoreHeroSubtitle: string;
    videoHeroTitle: string;
    videoHeroSubtitle: string;
    downloadApp: string;
    downloadManifest: string;
    copyAppLink: string;
    verifiedHttps: string;
    authModalTitle: string;
    authModalSubtitle: string;
    continueGoogle: string;
    continueFacebook: string;
    continueTelegram: string;
    telegramBotLabel: string;
    telegramBotHint: string;
    telegramConnectBtn: string;
    authRequiredNotice: string;
    githubGuideTitle: string;
    githubGuideSubtitle: string;
    close: string;
    submit: string;
    cancel: string;
  }
> = {
  bn: {
    navVideos: 'ভিডিও',
    navAppStore: 'App Store',
    navSaved: 'সংরক্ষিত',
    navGitHubGuide: 'GitHub গাইড',
    signIn: 'লগইন',
    signOut: 'লগআউট',
    account: 'অ্যাকাউন্ট',
    uploadVideo: 'ভিডিও যোগ করুন',
    shareApp: 'অ্যাপ লিঙ্ক শেয়ার করুন',
    searchVideosPlaceholder: 'ভিডিও খুঁজুন...',
    searchAppsPlaceholder: 'App Store-এ অ্যাপ খুঁজুন...',
    allCategories: 'সবগুলো',
    nowPlaying: 'এখন চলছে',
    downloadVideo: 'ভিডিও ডাউনলোড',
    downloading: 'ডাউনলোড হচ্ছে...',
    downloadedDone: 'ডাউনলোড সম্পন্ন',
    saveItem: 'সেভ করুন',
    savedItem: 'সেভ করা আছে',
    shareLink: 'লিঙ্ক শেয়ার',
    linkCopied: 'লিঙ্ক কপি হয়েছে',
    views: 'ভিউ',
    downloads: 'ডাউনলোড',
    likes: 'লাইক',
    likeVideo: 'পছন্দ করুন',
    upNext: 'পরবর্তী ভিডিও তালিকা',
    noVideosFound: 'এই ফিল্টারে কোনো ভিডিও পাওয়া যায়নি।',
    noAppsFound: 'এই ফিল্টারে কোনো অ্যাপ পাওয়া যায়নি।',
    noSavedFound: 'আপনি এখনো কোনো ভিডিও বা অ্যাপ সেভ করেননি।',
    exploreVideos: 'ভিডিও দেখুন',
    openAppStore: 'App Store খুলুন',
    appStoreHeroTitle: 'নিরাপদ অ্যাপ লিঙ্ক শেয়ারিং ও ডাউনলোড কেন্দ্র',
    appStoreHeroSubtitle:
      'ব্যবহারকারীরা এখানে HTTPS-যাচাইকৃত অ্যাপের লিঙ্ক শেয়ার করতে এবং নিরাপদভাবে সরাসরি ডাউনলোড করতে পারবেন।',
    videoHeroTitle: 'হাই-স্পিড ভিডিও স্ট্রিমিং ও অফলাইন ডাউনলোড',
    videoHeroSubtitle:
      'ইউটিউব-ধাঁচের থিয়েটার প্লেয়ারে ভিডিও দেখুন, গতি নিয়ন্ত্রণ করুন এবং সরাসরি ডিভাইসে ডাউনলোড করুন।',
    downloadApp: 'অ্যাপ ডাউনলোড',
    downloadManifest: 'রিলিজ ম্যানিফেস্ট (.json)',
    copyAppLink: 'লিঙ্ক কপি',
    verifiedHttps: 'HTTPS নিরাপদ লিঙ্ক',
    authModalTitle: 'অ্যাকাউন্টে লগইন করুন',
    authModalSubtitle: 'Gmail (Google), Facebook অথবা Telegram দিয়ে নিরাপদভাবে সাইন-ইন করুন।',
    continueGoogle: 'Gmail (Google) দিয়ে লগইন',
    continueFacebook: 'Facebook দিয়ে লগইন',
    continueTelegram: 'Telegram দিয়ে লগইন',
    telegramBotLabel: 'Telegram বটের পাবলিক ইউজারনেম (@bot_username)',
    telegramBotHint:
      'নিরাপত্তার জন্য কখনোই গোপন Bot Token ক্লায়েন্ট কোডে বা এখানে দেবেন না — শুধু পাবলিক @bot_username দিন।',
    telegramConnectBtn: 'Telegram উইজেট চালু করুন',
    authRequiredNotice: 'Firestore-এ প্রকাশ করতে অনুগ্রহ করে লগইন করুন।',
    githubGuideTitle: 'GitHub Pages ও নিরাপদ হোস্টিং গাইড',
    githubGuideSubtitle:
      'আপনার অ্যাপটি GitHub-এ আপলোড করলে যেন কোনো নিরাপত্তা সতর্কতা বা ক্ষতিকর ফ্ল্যাগ না আসে, তার জন্য যাচাইকৃত ব্যবস্থা।',
    close: 'বন্ধ করুন',
    submit: 'প্রকাশ করুন',
    cancel: 'বাতিল',
  },
  en: {
    navVideos: 'Videos',
    navAppStore: 'App Store',
    navSaved: 'Saved',
    navGitHubGuide: 'GitHub Guide',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    account: 'Account',
    uploadVideo: 'Publish Video',
    shareApp: 'Share App Link',
    searchVideosPlaceholder: 'Search videos...',
    searchAppsPlaceholder: 'Search apps in App Store...',
    allCategories: 'All',
    nowPlaying: 'Now Playing',
    downloadVideo: 'Download Video',
    downloading: 'Downloading...',
    downloadedDone: 'Downloaded',
    saveItem: 'Save',
    savedItem: 'Saved',
    shareLink: 'Share',
    linkCopied: 'Link Copied',
    views: 'views',
    downloads: 'downloads',
    likes: 'likes',
    likeVideo: 'Like',
    upNext: 'Up Next Queue',
    noVideosFound: 'No videos match your filter.',
    noAppsFound: 'No apps match your filter.',
    noSavedFound: 'You have not saved any videos or apps yet.',
    exploreVideos: 'Browse Videos',
    openAppStore: 'Open App Store',
    appStoreHeroTitle: 'Verified App Link Sharing & Download Hub',
    appStoreHeroSubtitle:
      'Share HTTPS-validated application links, release packages, and direct downloads safely across devices.',
    videoHeroTitle: 'Theater Video Streaming & Direct Download',
    videoHeroSubtitle:
      'Watch videos with adaptive playback speed controls and download MP4 clips straight to your device.',
    downloadApp: 'Download App',
    downloadManifest: 'Manifest (.json)',
    copyAppLink: 'Copy Link',
    verifiedHttps: 'Verified HTTPS',
    authModalTitle: 'Sign in to StreamHarbor',
    authModalSubtitle: 'Authenticate securely using Gmail (Google), Facebook, or Telegram.',
    continueGoogle: 'Continue with Gmail (Google)',
    continueFacebook: 'Continue with Facebook',
    continueTelegram: 'Continue with Telegram',
    telegramBotLabel: 'Public Telegram Bot Username (@bot_username)',
    telegramBotHint:
      'For GitHub & browser security, never put a secret Bot Token in client code—only enter the public @bot_username.',
    telegramConnectBtn: 'Launch Telegram Widget',
    authRequiredNotice: 'Sign in with a verified account to publish to Firestore.',
    githubGuideTitle: 'GitHub Pages Safe Hosting Checklist',
    githubGuideSubtitle:
      'Built-in safeguards so your repository and hosted app stay clean, transparent, and never flagged as malicious.',
    close: 'Close',
    submit: 'Publish',
    cancel: 'Cancel',
  },
};
