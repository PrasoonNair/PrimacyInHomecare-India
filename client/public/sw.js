// Service Worker for MyCareTeam Platform
// Optimized for mobile browsers including Chrome, Safari, Firefox, Edge

const CACHE_NAME = 'mycareapp-v1.0.0';
const STATIC_CACHE = 'static-v1.0.0';
const DYNAMIC_CACHE = 'dynamic-v1.0.0';

// Files to cache for offline functionality
const STATIC_FILES = [
  '/',
  '/manifest.json',
  '/src/assets/primacy-logo.svg',
  '/src/assets/primacy-logo-new.jpeg',
  // Core app shell
  '/client-dashboard',
  '/care-team-member-dashboard',
  '/administrator-dashboard',
  '/general-manager-dashboard',
  '/implementor-dashboard',
  '/hr-dashboard',
  '/finance-dashboard',
  '/family-member-dashboard'
];

// API endpoints to cache
const CACHEABLE_APIS = [
  '/api/auth/user',
  '/api/dashboard/',
  '/api/schedule',
  '/api/today-schedule',
  '/api/clients',
  '/api/care-plans'
];

// Chrome-specific optimizations
const CHROME_FEATURES = {
  backgroundSync: 'serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype,
  pushNotifications: 'serviceWorker' in navigator && 'PushManager' in window,
  webShare: 'share' in navigator
};

// Install event - cache static resources
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('Service Worker: Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .catch(error => {
        console.error('Service Worker: Failed to cache static files', error);
      })
  );
  
  // Take control immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Take control of all pages
  self.clients.claim();
});

// Fetch event - network with cache fallback strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip cross-origin requests
  if (!request.url.startsWith(self.location.origin)) {
    return;
  }
  
  event.respondWith(handleFetch(request));
});

async function handleFetch(request) {
  const url = new URL(request.url);
  
  try {
    // API requests - Network first, cache fallback
    if (url.pathname.startsWith('/api/')) {
      return await networkFirstStrategy(request);
    }
    
    // Static assets - Cache first, network fallback
    if (isStaticAsset(url.pathname)) {
      return await cacheFirstStrategy(request);
    }
    
    // Pages - Network first, cache fallback
    return await networkFirstStrategy(request);
    
  } catch (error) {
    console.error('Service Worker: Fetch failed', error);
    
    // Return offline fallback for navigation requests
    if (request.mode === 'navigate') {
      return caches.match('/') || new Response('Offline', { status: 503 });
    }
    
    return new Response('Network error', { status: 503 });
  }
}

// Network first strategy (for dynamic content)
async function networkFirstStrategy(request) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      // Cache successful API responses
      if (isCacheableAPI(request.url)) {
        const cache = await caches.open(DYNAMIC_CACHE);
        cache.put(request, response.clone());
      }
    }
    
    return response;
  } catch (error) {
    // Network failed, try cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    throw error;
  }
}

// Cache first strategy (for static assets)
async function cacheFirstStrategy(request) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    // Update cache in background
    updateCacheInBackground(request);
    return cachedResponse;
  }
  
  // Not in cache, fetch from network
  const response = await fetch(request);
  
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, response.clone());
  }
  
  return response;
}

// Background cache update
async function updateCacheInBackground(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response);
    }
  } catch (error) {
    // Silently fail background updates
  }
}

// Check if URL is a static asset
function isStaticAsset(pathname) {
  return pathname.includes('.') || 
         pathname.startsWith('/assets/') ||
         pathname.startsWith('/src/assets/') ||
         pathname === '/manifest.json';
}

// Check if API should be cached
function isCacheableAPI(url) {
  return CACHEABLE_APIS.some(api => url.includes(api));
}

// Background sync for offline actions (Chrome/Edge)
if (CHROME_FEATURES.backgroundSync) {
  self.addEventListener('sync', (event) => {
    console.log('Service Worker: Background sync triggered', event.tag);
    
    if (event.tag === 'background-sync-visits') {
      event.waitUntil(syncVisitData());
    }
    
    if (event.tag === 'background-sync-assessments') {
      event.waitUntil(syncAssessmentData());
    }
  });
}

// Sync visit data when back online
async function syncVisitData() {
  try {
    // Get stored offline data
    const offlineData = await getStoredData('offline-visits');
    
    for (const visitData of offlineData) {
      await fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(visitData)
      });
    }
    
    // Clear stored data after successful sync
    await clearStoredData('offline-visits');
    
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Sync assessment data when back online
async function syncAssessmentData() {
  try {
    const offlineData = await getStoredData('offline-assessments');
    
    for (const assessmentData of offlineData) {
      await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assessmentData)
      });
    }
    
    await clearStoredData('offline-assessments');
    
  } catch (error) {
    console.error('Assessment sync failed:', error);
  }
}

// Push notification handling (Chrome/Firefox)
if (CHROME_FEATURES.pushNotifications) {
  self.addEventListener('push', (event) => {
    const options = {
      body: event.data ? event.data.text() : 'New notification',
      icon: '/src/assets/primacy-logo.svg',
      badge: '/src/assets/primacy-logo.svg',
      vibrate: [200, 100, 200],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '1'
      },
      actions: [
        {
          action: 'explore',
          title: 'View Details',
          icon: '/src/assets/icon-view.png'
        },
        {
          action: 'close',
          title: 'Close',
          icon: '/src/assets/icon-close.png'
        }
      ]
    };
    
    event.waitUntil(
      self.registration.showNotification('MyCareTeam', options)
    );
  });
  
  self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'explore') {
      event.waitUntil(
        clients.openWindow('/')
      );
    }
  });
}

// Utility functions for IndexedDB storage
async function getStoredData(storeName) {
  return new Promise((resolve) => {
    // Simplified - would use IndexedDB in production
    resolve([]);
  });
}

async function clearStoredData(storeName) {
  // Simplified - would clear IndexedDB in production
  return Promise.resolve();
}

// Message handling for client communication
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    event.ports[0].postMessage({
      type: 'CACHE_STATUS',
      cached: true,
      version: CACHE_NAME
    });
  }
});

console.log('Service Worker: Loaded successfully for MyCareTeam Platform');