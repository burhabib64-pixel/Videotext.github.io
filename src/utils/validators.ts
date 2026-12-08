import type { AppCategory, AppListing, AppPlatform, Language, VideoCategory } from '../types/media';

export const BLUEPRINT_LIMITS = {
  TITLE_MIN: 2,
  TITLE_MAX: 120,
  APP_NAME_MIN: 2,
  APP_NAME_MAX: 80,
  DEVELOPER_MIN: 2,
  DEVELOPER_MAX: 80,
  TAGLINE_MIN: 2,
  TAGLINE_MAX: 160,
  DESCRIPTION_MAX: 1000,
  AUTHOR_MIN: 1,
  AUTHOR_MAX: 80,
  URL_MAX: 500,
  VERSION_MAX: 24,
  DURATION_MAX: 16,
} as const;

export const BLUEPRINT_PATTERNS = {
  ID: /^[a-zA-Z0-9_-]+$/,
  HTTPS_URL: /^https:\/\/[^\s]+$/,
  VIDEO_URL: /^(https:\/\/|\.\/media\/)[^\s]+$/,
  DURATION: /^[0-9]{1,2}:[0-9]{2}$/,
  VERSION: /^v?[0-9]+(\.[0-9]+)*(-[a-zA-Z0-9.]+)?$/,
  TELEGRAM_BOT_SECRET_LOOKALIKE: /^[0-9]{6,}:[A-Za-z0-9_-]{20,}$/,
  TELEGRAM_USERNAME: /^@?[a-zA-Z][a-zA-Z0-9_]{3,30}$/,
} as const;

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'Tutorial',
  'Technology',
  'Travel',
  'Audio',
  'Architecture',
  'AppDemo',
];

export const APP_CATEGORIES: AppCategory[] = [
  'Productivity',
  'Developer',
  'Media',
  'Utility',
  'Education',
  'Social',
];

export const APP_PLATFORMS: AppPlatform[] = ['Web', 'Android', 'Desktop', 'Cross-Platform'];

const BLOCKED_PROTOCOLS = ['javascript:', 'data:', 'vbscript:', 'file:', 'ftp:'];

export function isSafeHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.length < 10 || trimmed.length > BLUEPRINT_LIMITS.URL_MAX) return false;
  const lower = trimmed.toLowerCase();
  if (BLOCKED_PROTOCOLS.some((proto) => lower.startsWith(proto))) return false;
  if (!BLUEPRINT_PATTERNS.HTTPS_URL.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function isSafeVideoUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.length < 8 || trimmed.length > BLUEPRINT_LIMITS.URL_MAX) return false;
  const lower = trimmed.toLowerCase();
  if (BLOCKED_PROTOCOLS.some((proto) => lower.startsWith(proto))) return false;
  if (trimmed.startsWith('./media/')) {
    return /^(\.\/media\/)[a-zA-Z0-9_.-]+\.(mp4|webm|ogg)$/i.test(trimmed);
  }
  return isSafeHttpsUrl(trimmed);
}

export interface VideoInput {
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: string;
  authorName: string;
}

export interface ValidationResult<T> {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: T;
}

export function validateVideoSubmission(input: VideoInput): ValidationResult<{
  title: string;
  description: string;
  category: VideoCategory;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  authorName: string;
}> {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const description = input.description.trim();
  const videoUrl = input.videoUrl.trim();
  const thumbnailUrl = (input.thumbnailUrl || '').trim();
  const duration = input.duration.trim() || '0:06';
  const authorName = input.authorName.trim();

  if (title.length < BLUEPRINT_LIMITS.TITLE_MIN || title.length > BLUEPRINT_LIMITS.TITLE_MAX) {
    errors.title = 'Title must be between 2 and 120 characters.';
  }
  if (description.length > BLUEPRINT_LIMITS.DESCRIPTION_MAX) {
    errors.description = 'Description must be 1000 characters or less.';
  }
  if (!VIDEO_CATEGORIES.includes(input.category as VideoCategory)) {
    errors.category = 'Select a valid video category.';
  }
  if (!isSafeVideoUrl(videoUrl)) {
    errors.videoUrl = 'Provide a verified https:// video URL or ./media/ clip.';
  }
  if (thumbnailUrl.length > 0 && !isSafeHttpsUrl(thumbnailUrl) && !thumbnailUrl.startsWith('./')) {
    errors.thumbnailUrl = 'Thumbnail must use a valid https:// URL.';
  }
  if (!BLUEPRINT_PATTERNS.DURATION.test(duration)) {
    errors.duration = 'Duration must use mm:ss format (e.g. 04:15).';
  }
  if (authorName.length < BLUEPRINT_LIMITS.AUTHOR_MIN || authorName.length > BLUEPRINT_LIMITS.AUTHOR_MAX) {
    errors.authorName = 'Author name is required (max 80 chars).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      title,
      description,
      category: input.category as VideoCategory,
      videoUrl,
      thumbnailUrl,
      duration,
      authorName,
    },
  };
}

export interface AppInput {
  name: string;
  developer: string;
  tagline: string;
  description: string;
  category: string;
  platform: string;
  version: string;
  downloadUrl: string;
  shareUrl?: string;
  iconGlyph?: string;
}

export function validateAppSubmission(input: AppInput): ValidationResult<{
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
}> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const developer = input.developer.trim();
  const tagline = input.tagline.trim();
  const description = input.description.trim();
  const version = input.version.trim();
  const downloadUrl = input.downloadUrl.trim();
  const shareUrl = (input.shareUrl || '').trim() || downloadUrl;
  const iconGlyph = (input.iconGlyph || 'box').trim().slice(0, 32);

  if (name.length < BLUEPRINT_LIMITS.APP_NAME_MIN || name.length > BLUEPRINT_LIMITS.APP_NAME_MAX) {
    errors.name = 'App name must be 2 to 80 characters.';
  }
  if (developer.length < BLUEPRINT_LIMITS.DEVELOPER_MIN || developer.length > BLUEPRINT_LIMITS.DEVELOPER_MAX) {
    errors.developer = 'Developer name must be 2 to 80 characters.';
  }
  if (tagline.length < BLUEPRINT_LIMITS.TAGLINE_MIN || tagline.length > BLUEPRINT_LIMITS.TAGLINE_MAX) {
    errors.tagline = 'Tagline must be 2 to 160 characters.';
  }
  if (description.length < 2 || description.length > BLUEPRINT_LIMITS.DESCRIPTION_MAX) {
    errors.description = 'Description must be 2 to 1000 characters.';
  }
  if (!APP_CATEGORIES.includes(input.category as AppCategory)) {
    errors.category = 'Choose a valid app category.';
  }
  if (!APP_PLATFORMS.includes(input.platform as AppPlatform)) {
    errors.platform = 'Choose a valid target platform.';
  }
  if (!BLUEPRINT_PATTERNS.VERSION.test(version) || version.length > BLUEPRINT_LIMITS.VERSION_MAX) {
    errors.version = 'Use semantic version format like 1.0.0 or v2.1.4.';
  }
  if (!isSafeHttpsUrl(downloadUrl)) {
    errors.downloadUrl = 'Download link must be a valid https:// URL (unsafe protocols are blocked).';
  }
  if (!isSafeHttpsUrl(shareUrl)) {
    errors.shareUrl = 'Share link must be a valid https:// URL.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      name,
      developer,
      tagline,
      description,
      category: input.category as AppCategory,
      platform: input.platform as AppPlatform,
      version,
      downloadUrl,
      shareUrl,
      iconGlyph,
    },
  };
}

export function validateTelegramBotUsername(raw: string): { valid: boolean; normalized?: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter your public Telegram bot username (e.g. my_app_login_bot).' };
  }
  if (BLUEPRINT_PATTERNS.TELEGRAM_BOT_SECRET_LOOKALIKE.test(trimmed)) {
    return {
      valid: false,
      error: 'Never enter a secret Bot Token in client code. Only enter the public @bot_username.',
    };
  }
  const normalized = trimmed.startsWith('@') ? trimmed.slice(1) : trimmed;
  if (!BLUEPRINT_PATTERNS.TELEGRAM_USERNAME.test(normalized)) {
    return {
      valid: false,
      error: 'Username must be 4–31 characters (letters, numbers, underscores).',
    };
  }
  return { valid: true, normalized };
}

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatCompactNumber(count: number, lang: Language = 'en'): string {
  if (!Number.isFinite(count) || count < 0) return '0';
  if (count < 1000) return String(Math.floor(count));
  if (count < 1_000_000) {
    const val = (count / 1000).toFixed(count >= 10_000 ? 0 : 1);
    return lang === 'bn' ? `${val}K` : `${val}K`;
  }
  const val = (count / 1_000_000).toFixed(1);
  return `${val}M`;
}

export function buildAppDownloadManifest(app: AppListing): string {
  return JSON.stringify(
    {
      schema: 'streamharbor.app.manifest.v1',
      name: app.name,
      developer: app.developer,
      version: app.version,
      platform: app.platform,
      category: app.category,
      downloadUrl: app.downloadUrl,
      shareUrl: app.shareUrl,
      verifiedProtocol: 'https',
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
}
