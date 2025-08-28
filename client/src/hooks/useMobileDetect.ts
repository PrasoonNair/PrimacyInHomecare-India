import { useState, useEffect } from 'react';

interface MobileDetection {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouchDevice: boolean;
  orientation: 'portrait' | 'landscape';
  screenSize: {
    width: number;
    height: number;
  };
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: {
    name: string;
    version: string;
    isChrome: boolean;
    isSafari: boolean;
    isFirefox: boolean;
    isEdge: boolean;
  };
}

export function useMobileDetect(): MobileDetection {
  const [detection, setDetection] = useState<MobileDetection>(() => {
    // Initial detection on mount
    return detectDevice();
  });

  useEffect(() => {
    const handleResize = () => {
      setDetection(detectDevice());
    };

    const handleOrientationChange = () => {
      // Delay to ensure viewport has updated
      setTimeout(() => {
        setDetection(detectDevice());
      }, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return detection;
}

function detectDevice(): MobileDetection {
  const width = window.innerWidth;
  const height = window.innerHeight;
  
  // Device type detection
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  // Touch device detection
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  
  // Orientation detection
  const orientation = height > width ? 'portrait' : 'landscape';
  
  // Device type priority
  let deviceType: 'mobile' | 'tablet' | 'desktop';
  if (isMobile) deviceType = 'mobile';
  else if (isTablet) deviceType = 'tablet';
  else deviceType = 'desktop';

  // Browser detection
  const userAgent = navigator.userAgent;
  const browser = {
    name: getBrowserName(userAgent),
    version: getBrowserVersion(userAgent),
    isChrome: /Chrome/i.test(userAgent) && !/Edge/i.test(userAgent),
    isSafari: /Safari/i.test(userAgent) && !/Chrome/i.test(userAgent),
    isFirefox: /Firefox/i.test(userAgent),
    isEdge: /Edge/i.test(userAgent)
  };

  return {
    isMobile,
    isTablet,
    isDesktop,
    isTouchDevice,
    orientation,
    screenSize: { width, height },
    deviceType,
    browser
  };
}

function getBrowserName(userAgent: string): string {
  if (/Chrome/i.test(userAgent) && !/Edge/i.test(userAgent)) return 'Chrome';
  if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent)) return 'Safari';
  if (/Firefox/i.test(userAgent)) return 'Firefox';
  if (/Edge/i.test(userAgent)) return 'Edge';
  if (/Opera/i.test(userAgent)) return 'Opera';
  return 'Unknown';
}

function getBrowserVersion(userAgent: string): string {
  const match = userAgent.match(/(Chrome|Safari|Firefox|Edge|Opera)\/(\d+)/i);
  return match ? match[2] : 'Unknown';
}

// Hook for Chrome-specific features
export function useChromeFeatures() {
  const { browser } = useMobileDetect();
  
  return {
    isChrome: browser.isChrome,
    supportsWebShare: 'share' in navigator,
    supportsInstallPrompt: 'BeforeInstallPromptEvent' in window,
    supportsPushNotifications: 'PushManager' in window,
    supportsServiceWorker: 'serviceWorker' in navigator,
    supportsWebP: checkWebPSupport(),
    supportsCustomTabs: browser.isChrome && 'AndroidInterface' in window
  };
}

function checkWebPSupport(): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  
  const dataURL = canvas.toDataURL('image/webp');
  return dataURL.indexOf('data:image/webp') === 0;
}

// Hook for iOS Safari specific features
export function useIOSFeatures() {
  const { browser, isTouchDevice } = useMobileDetect();
  
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
  const isSafari = browser.isSafari;
  
  return {
    isIOS,
    isSafari,
    supportsAddToHomeScreen: isIOS && isSafari,
    supportsSafeArea: CSS.supports('padding: env(safe-area-inset-top)'),
    supportsHapticFeedback: 'vibrate' in navigator,
    isStandalone: window.matchMedia('(display-mode: standalone)').matches,
    canInstallPWA: isIOS && isSafari && !window.matchMedia('(display-mode: standalone)').matches
  };
}

// Hook for touch gestures
export function useTouchGestures() {
  const { isTouchDevice } = useMobileDetect();
  
  return {
    isTouchDevice,
    enableSwipeGestures: isTouchDevice,
    enablePinchZoom: isTouchDevice,
    enableTouchCallouts: isTouchDevice,
    optimizeForTouch: isTouchDevice
  };
}