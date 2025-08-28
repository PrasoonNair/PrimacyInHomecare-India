import { useEffect, useState } from 'react';

interface MobileDetection {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isSafari: boolean;
  isChrome: boolean;
  screenSize: 'mobile' | 'tablet' | 'desktop';
  orientation: 'portrait' | 'landscape';
  touchEnabled: boolean;
}

export const useMobileDetect = (): MobileDetection => {
  const [detection, setDetection] = useState<MobileDetection>(() => {
    const userAgent = navigator.userAgent || '';
    const screenWidth = window.innerWidth;
    
    // Device detection
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent) || screenWidth <= 768;
    const isTablet = /iPad|Android/i.test(userAgent) && screenWidth > 768 && screenWidth <= 1024;
    const isDesktop = !isMobile && !isTablet;
    
    // OS detection
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
    const isAndroid = /Android/.test(userAgent);
    
    // Browser detection
    const isSafari = /^((?!chrome|android).)*safari/i.test(userAgent);
    const isChrome = /Chrome/.test(userAgent) && /Google Inc/.test(navigator.vendor);
    
    // Screen size
    const screenSize = screenWidth <= 768 ? 'mobile' : screenWidth <= 1024 ? 'tablet' : 'desktop';
    
    // Orientation
    const orientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
    
    // Touch capability
    const touchEnabled = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    return {
      isMobile,
      isTablet,
      isDesktop,
      isIOS,
      isAndroid,
      isSafari,
      isChrome,
      screenSize,
      orientation,
      touchEnabled
    };
  });
  
  useEffect(() => {
    const handleResize = () => {
      const screenWidth = window.innerWidth;
      const userAgent = navigator.userAgent || '';
      
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent) || screenWidth <= 768;
      const isTablet = /iPad|Android/i.test(userAgent) && screenWidth > 768 && screenWidth <= 1024;
      const screenSize = screenWidth <= 768 ? 'mobile' : screenWidth <= 1024 ? 'tablet' : 'desktop';
      const orientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
      
      setDetection(prev => ({
        ...prev,
        isMobile,
        isTablet,
        isDesktop: !isMobile && !isTablet,
        screenSize,
        orientation
      }));
    };
    
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);
  
  return detection;
};

// Responsive breakpoint hook
export const useResponsive = () => {
  const [breakpoint, setBreakpoint] = useState<'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'>(() => {
    const width = window.innerWidth;
    if (width < 640) return 'xs';
    if (width < 768) return 'sm';
    if (width < 1024) return 'md';
    if (width < 1280) return 'lg';
    if (width < 1536) return 'xl';
    return '2xl';
  });
  
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) setBreakpoint('xs');
      else if (width < 768) setBreakpoint('sm');
      else if (width < 1024) setBreakpoint('md');
      else if (width < 1280) setBreakpoint('lg');
      else if (width < 1536) setBreakpoint('xl');
      else setBreakpoint('2xl');
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return {
    breakpoint,
    isMobile: breakpoint === 'xs' || breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: breakpoint === 'lg' || breakpoint === 'xl' || breakpoint === '2xl'
  };
};