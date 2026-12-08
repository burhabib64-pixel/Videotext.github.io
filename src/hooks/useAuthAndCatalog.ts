import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  increment,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithFacebookPopup,
  signInWithGooglePopup,
  signOutFirebase,
  testConnection,
} from '../lib/firebase';
import { SEED_APPS, SEED_VIDEOS } from '../data/seedCatalog';
import type {
  AppListing,
  AppUser,
  AuthProviderType,
  SavedItem,
  TelegramSessionUser,
  VideoItem,
} from '../types/media';

const LOCAL_APPS_KEY = 'streamharbor_local_apps_v1';
const LOCAL_VIDEOS_KEY = 'streamharbor_local_videos_v1';
const LOCAL_SAVED_KEY = 'streamharbor_local_saved_v1';
const LOCAL_TG_USER_KEY = 'streamharbor_telegram_user_v1';

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function mapFirebaseUser(user: FirebaseUser): AppUser {
  const providerId = user.providerData[0]?.providerId || 'google.com';
  let provider: AuthProviderType = 'google';
  if (providerId.includes('facebook')) provider = 'facebook';
  return {
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'Creator',
    email: user.email,
    emailVerified: user.emailVerified,
    provider,
    photoUrl: user.photoURL,
    isFirebaseAuthenticated: true,
  };
}

export function useAuthAndCatalog() {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [firebaseVideos, setFirebaseVideos] = useState<VideoItem[]>([]);
  const [firebaseApps, setFirebaseApps] = useState<AppListing[]>([]);
  const [localVideos, setLocalVideos] = useState<VideoItem[]>(() =>
    readStorageJson<VideoItem[]>(LOCAL_VIDEOS_KEY, [])
  );
  const [localApps, setLocalApps] = useState<AppListing[]>(() =>
    readStorageJson<AppListing[]>(LOCAL_APPS_KEY, [])
  );
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() =>
    readStorageJson<SavedItem[]>(LOCAL_SAVED_KEY, [])
  );
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Startup connection check
  useEffect(() => {
    void testConnection();
  }, []);

  // Sync user profile to Firestore when signed in via Firebase
  const syncUserDocument = useCallback(async (user: FirebaseUser, provider: AuthProviderType) => {
    if (!user.emailVerified) return;
    const profilePath = `users/${user.uid}`;
    const privatePath = `users/${user.uid}/private/info`;
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          displayName: (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 80),
          provider,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await setDoc(
        doc(db, 'users', user.uid, 'private', 'info'),
        {
          uid: user.uid,
          email: user.email || '',
          providerId: user.providerData[0]?.providerId || provider,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      // Keep UI resilient if merge hits immutable createdAt on existing docs
      console.warn('Profile sync notice:', profilePath, privatePath, error);
    }
  }, []);

  // Subscribe to Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const mapped = mapFirebaseUser(fbUser);
        setCurrentUser(mapped);
        void syncUserDocument(fbUser, mapped.provider);
      } else {
        const tgUser = readStorageJson<TelegramSessionUser | null>(LOCAL_TG_USER_KEY, null);
        if (tgUser) {
          setCurrentUser({
            uid: `tg_${tgUser.id}`,
            displayName: [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' '),
            email: null,
            emailVerified: false,
            provider: 'telegram',
            photoUrl: tgUser.photo_url || null,
            username: tgUser.username || null,
            isFirebaseAuthenticated: false,
          });
        } else {
          setCurrentUser(null);
        }
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [syncUserDocument]);

  // Load public videos & apps once on startup (bounded queries)
  const refreshPublicCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const videosQ = query(
        collection(db, 'videos'),
        where('visibility', '==', 'public'),
        limit(30)
      );
      const videosSnap = await getDocs(videosQ);
      const loadedVideos: VideoItem[] = videosSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            description: String(data.description || ''),
            category: data.category,
            videoUrl: String(data.videoUrl || ''),
            thumbnailUrl: String(data.thumbnailUrl || ''),
            duration: String(data.duration || '0:06'),
            authorName: String(data.authorName || 'Creator'),
            ownerId: String(data.ownerId || ''),
            visibility: 'public' as const,
            viewsCount: Number(data.viewsCount || 0),
            downloadsCount: Number(data.downloadsCount || 0),
            likesCount: Number(data.likesCount || 0),
            createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      setFirebaseVideos(loadedVideos);
    } catch (error) {
      console.warn('Videos public query fallback to seed catalog:', error);
    }

    try {
      const appsQ = query(
        collection(db, 'apps'),
        where('visibility', '==', 'public'),
        limit(30)
      );
      const appsSnap = await getDocs(appsQ);
      const loadedApps: AppListing[] = appsSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            developer: String(data.developer || ''),
            tagline: String(data.tagline || ''),
            description: String(data.description || ''),
            category: data.category,
            platform: data.platform,
            version: String(data.version || '1.0.0'),
            downloadUrl: String(data.downloadUrl || ''),
            shareUrl: String(data.shareUrl || ''),
            iconGlyph: String(data.iconGlyph || 'box'),
            ownerId: String(data.ownerId || ''),
            visibility: 'public' as const,
            downloadsCount: Number(data.downloadsCount || 0),
            createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      setFirebaseApps(loadedApps);
    } catch (error) {
      console.warn('Apps public query fallback to seed catalog:', error);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  // Live listener for authenticated user's saved items (gated on authReady + Firebase auth)
  useEffect(() => {
    if (!authReady || !currentUser?.isFirebaseAuthenticated) return;
    const uid = currentUser.uid;
    const path = `users/${uid}/saved`;
    const q = query(collection(db, 'users', uid, 'saved'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: SavedItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            itemType: data.itemType,
            targetId: String(data.targetId),
            title: String(data.title),
            createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          };
        });
        setSavedItems(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [authReady, currentUser?.isFirebaseAuthenticated, currentUser?.uid]);

  const signInGoogle = async () => {
    setAuthError(null);
    try {
      window.localStorage.removeItem(LOCAL_TG_USER_KEY);
      await signInWithGooglePopup();
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setAuthError(message);
      return false;
    }
  };

  const signInFacebook = async () => {
    setAuthError(null);
    try {
      window.localStorage.removeItem(LOCAL_TG_USER_KEY);
      await signInWithFacebookPopup();
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('operation-not-allowed')) {
        setAuthError(
          'Facebook Auth is not yet enabled in Firebase Console. Go to Firebase Console -> Authentication -> Sign-in method -> Enable Facebook with your App ID & App Secret.'
        );
      } else {
        setAuthError(message);
      }
      return false;
    }
  };

  const completeTelegramLogin = (tgUser: TelegramSessionUser) => {
    setAuthError(null);
    writeStorageJson(LOCAL_TG_USER_KEY, tgUser);
    setCurrentUser({
      uid: `tg_${tgUser.id}`,
      displayName: [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' '),
      email: null,
      emailVerified: false,
      provider: 'telegram',
      photoUrl: tgUser.photo_url || null,
      username: tgUser.username || null,
      isFirebaseAuthenticated: false,
    });
  };

  const logout = async () => {
    setAuthError(null);
    window.localStorage.removeItem(LOCAL_TG_USER_KEY);
    if (auth.currentUser) {
      await signOutFirebase();
    }
    setCurrentUser(null);
    setSavedItems(readStorageJson<SavedItem[]>(LOCAL_SAVED_KEY, []));
  };

  const publishApp = async (
    payload: Omit<AppListing, 'id' | 'ownerId' | 'visibility' | 'downloadsCount' | 'createdAtMs'>
  ): Promise<{ persistedTo: 'firestore' | 'local' }> => {
    if (currentUser?.isFirebaseAuthenticated && currentUser.emailVerified) {
      const path = 'apps';
      try {
        await addDoc(collection(db, path), {
          ...payload,
          ownerId: currentUser.uid,
          visibility: 'public',
          downloadsCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await refreshPublicCatalog();
        return { persistedTo: 'firestore' };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const newApp: AppListing = {
      ...payload,
      id: `local-app-${Date.now()}`,
      ownerId: currentUser?.uid || 'local_creator',
      visibility: 'public',
      downloadsCount: 0,
      createdAtMs: Date.now(),
    };
    const next = [newApp, ...localApps];
    setLocalApps(next);
    writeStorageJson(LOCAL_APPS_KEY, next);
    return { persistedTo: 'local' };
  };

  const publishVideo = async (
    payload: Omit<
      VideoItem,
      'id' | 'ownerId' | 'visibility' | 'viewsCount' | 'downloadsCount' | 'likesCount' | 'createdAtMs'
    >
  ): Promise<{ persistedTo: 'firestore' | 'local' }> => {
    if (currentUser?.isFirebaseAuthenticated && currentUser.emailVerified) {
      const path = 'videos';
      try {
        await addDoc(collection(db, path), {
          ...payload,
          ownerId: currentUser.uid,
          visibility: 'public',
          viewsCount: 0,
          downloadsCount: 0,
          likesCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await refreshPublicCatalog();
        return { persistedTo: 'firestore' };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const newVideo: VideoItem = {
      ...payload,
      id: `local-video-${Date.now()}`,
      ownerId: currentUser?.uid || 'local_creator',
      visibility: 'public',
      viewsCount: 1,
      downloadsCount: 0,
      likesCount: 0,
      createdAtMs: Date.now(),
    };
    const next = [newVideo, ...localVideos];
    setLocalVideos(next);
    writeStorageJson(LOCAL_VIDEOS_KEY, next);
    return { persistedTo: 'local' };
  };

  const incrementVideoMetric = async (video: VideoItem, field: 'downloadsCount' | 'likesCount') => {
    if (!video.isSeed && !video.id.startsWith('local-') && currentUser?.isFirebaseAuthenticated && currentUser.emailVerified) {
      const path = `videos/${video.id}`;
      try {
        await updateDoc(doc(db, 'videos', video.id), {
          [field]: increment(1),
          updatedAt: serverTimestamp(),
        });
        setFirebaseVideos((prev) =>
          prev.map((v) => (v.id === video.id ? { ...v, [field]: v[field] + 1 } : v))
        );
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    setLocalVideos((prev) => {
      const updated = prev.map((v) => (v.id === video.id ? { ...v, [field]: v[field] + 1 } : v));
      writeStorageJson(LOCAL_VIDEOS_KEY, updated);
      return updated;
    });
  };

  const incrementAppDownload = async (appItem: AppListing) => {
    if (!appItem.isSeed && !appItem.id.startsWith('local-') && currentUser?.isFirebaseAuthenticated && currentUser.emailVerified) {
      const path = `apps/${appItem.id}`;
      try {
        await updateDoc(doc(db, 'apps', appItem.id), {
          downloadsCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        setFirebaseApps((prev) =>
          prev.map((a) => (a.id === appItem.id ? { ...a, downloadsCount: a.downloadsCount + 1 } : a))
        );
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    setLocalApps((prev) => {
      const updated = prev.map((a) =>
        a.id === appItem.id ? { ...a, downloadsCount: a.downloadsCount + 1 } : a
      );
      writeStorageJson(LOCAL_APPS_KEY, updated);
      return updated;
    });
  };

  const toggleSaveItem = async (itemType: 'video' | 'app', targetId: string, title: string) => {
    const savedId = `${itemType}_${targetId}`;
    const existing = savedItems.find((s) => s.id === savedId || s.targetId === targetId);

    if (currentUser?.isFirebaseAuthenticated && currentUser.emailVerified) {
      const path = `users/${currentUser.uid}/saved/${savedId}`;
      try {
        if (existing) {
          await deleteDoc(doc(db, 'users', currentUser.uid, 'saved', existing.id));
        } else {
          await setDoc(doc(db, 'users', currentUser.uid, 'saved', savedId), {
            ownerId: currentUser.uid,
            itemType,
            targetId,
            title: title.slice(0, 120),
            createdAt: serverTimestamp(),
          });
        }
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }

    const next = existing
      ? savedItems.filter((s) => s.id !== existing.id)
      : [{ id: savedId, itemType, targetId, title, createdAtMs: Date.now() }, ...savedItems];
    setSavedItems(next);
    writeStorageJson(LOCAL_SAVED_KEY, next);
  };

  const allVideos = [...localVideos, ...firebaseVideos, ...SEED_VIDEOS];
  const allApps = [...localApps, ...firebaseApps, ...SEED_APPS];

  return {
    authReady,
    currentUser,
    authError,
    setAuthError,
    loadingCatalog,
    videos: allVideos,
    apps: allApps,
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
  };
}
