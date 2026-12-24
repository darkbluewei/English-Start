import { useCallback, useEffect, useState } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineReady, setOfflineReady] = useState<boolean>(false);
  const [cachedAssetCount, setCachedAssetCount] = useState<number>(0);

  const refreshCacheInfo = useCallback(async () => {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    try {
      const cacheNames = await window.caches.keys();
      let totalEntries = 0;
      for (const name of cacheNames) {
        const cache = await window.caches.open(name);
        const keys = await cache.keys();
        totalEntries += keys.length;
      }
      setCachedAssetCount(totalEntries);
      if (totalEntries > 0) {
        setOfflineReady(true);
      }
    } catch {
      // ignore CacheStorage restrictions
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleOfflineReady = () => {
      setOfflineReady(true);
      void refreshCacheInfo();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('pwa-offline-ready', handleOfflineReady);
    window.addEventListener('pwa-sw-registered', handleOfflineReady);

    void refreshCacheInfo();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('pwa-offline-ready', handleOfflineReady);
      window.removeEventListener('pwa-sw-registered', handleOfflineReady);
    };
  }, [refreshCacheInfo]);

  const warmOfflineCache = useCallback(async () => {
    if (typeof window === 'undefined' || !('caches' in window)) return false;
    try {
      const cache = await window.caches.open('english-start-offline-assets');
      const staticAssets = [
        '/',
        '/index.html',
        '/icon.svg',
        '/pwa-192x192.png',
        '/pwa-512x512.png',
        '/src/assets/images/lingo_mascot_1795366786143.jpg',
        '/src/assets/images/planet_hero_banner_1795366786238.jpg',
      ];
      await Promise.allSettled(
        staticAssets.map(async (url) => {
          const resp = await fetch(url, { cache: 'reload' }).catch(() => null);
          if (resp && resp.ok) {
            await cache.put(url, resp);
          }
        })
      );
      await refreshCacheInfo();
      setOfflineReady(true);
      return true;
    } catch {
      return false;
    }
  }, [refreshCacheInfo]);

  return {
    isOnline,
    offlineReady,
    cachedAssetCount,
    refreshCacheInfo,
    warmOfflineCache,
  };
}
