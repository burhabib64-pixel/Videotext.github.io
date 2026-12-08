export type Language = 'bn' | 'en';

export type AuthProviderType = 'google' | 'facebook' | 'telegram';

export type VideoCategory =
  | 'Tutorial'
  | 'Technology'
  | 'Travel'
  | 'Audio'
  | 'Architecture'
  | 'AppDemo';

export type AppCategory =
  | 'Productivity'
  | 'Developer'
  | 'Media'
  | 'Utility'
  | 'Education'
  | 'Social';

export type AppPlatform = 'Web' | 'Android' | 'Desktop' | 'Cross-Platform';

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  category: VideoCategory;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  authorName: string;
  ownerId: string;
  visibility: 'public';
  viewsCount: number;
  downloadsCount: number;
  likesCount: number;
  createdAtMs: number;
  isSeed?: boolean;
}

export interface AppListing {
  id: string;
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
  ownerId: string;
  visibility: 'public';
  downloadsCount: number;
  createdAtMs: number;
  isSeed?: boolean;
}

export interface SavedItem {
  id: string;
  itemType: 'video' | 'app';
  targetId: string;
  title: string;
  createdAtMs: number;
}

export interface TelegramSessionUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

export interface AppUser {
  uid: string;
  displayName: string;
  email?: string | null;
  emailVerified: boolean;
  provider: AuthProviderType;
  photoUrl?: string | null;
  username?: string | null;
  isFirebaseAuthenticated: boolean;
}
