import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, Download, Smartphone } from "lucide-react";
import { useChromeFeatures, useIOSFeatures } from "@/hooks/useMobileDetect";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  
  const { isChrome, supportsInstallPrompt } = useChromeFeatures();
  const { isIOS, canInstallPWA, isStandalone } = useIOSFeatures();

  useEffect(() => {
    // Check if already installed
    setIsInstalled(isStandalone);

    // Chrome/Edge install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Show prompt after a delay if not already dismissed
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (!dismissed && !isStandalone) {
        setTimeout(() => setShowPrompt(true), 3000);
      }
    };

    // Detect when app is installed
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isStandalone]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
          console.log('PWA install accepted');
        } else {
          console.log('PWA install dismissed');
        }
        
        setDeferredPrompt(null);
        setShowPrompt(false);
      } catch (error) {
        console.error('Error installing PWA:', error);
      }
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', 'true');
  };

  // Don't show if already installed or not supported
  if (isInstalled || (!deferredPrompt && !canInstallPWA) || !showPrompt) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80">
      <Card className="border-primary shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Smartphone className="h-5 w-5 text-primary" />
            </div>
            
            <div className="flex-1">
              <h3 className="font-semibold text-sm">Install MyCareTeam</h3>
              <p className="text-xs text-gray-600 mt-1">
                {isIOS 
                  ? "Add to your home screen for quick access"
                  : "Install our app for a better experience"
                }
              </p>
              
              <div className="flex gap-2 mt-3">
                {isIOS ? (
                  <IOSInstallInstructions />
                ) : (
                  <Button
                    size="sm"
                    onClick={handleInstallClick}
                    className="text-xs h-8"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Install
                  </Button>
                )}
                
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDismiss}
                  className="text-xs h-8"
                >
                  Not now
                </Button>
              </div>
            </div>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function IOSInstallInstructions() {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <>
      <Button
        size="sm"
        onClick={() => setShowInstructions(!showInstructions)}
        className="text-xs h-8"
      >
        <Download className="h-3 w-3 mr-1" />
        How to Install
      </Button>
      
      {showInstructions && (
        <div className="absolute bottom-full left-0 right-0 mb-2 p-3 bg-white border border-gray-200 rounded-lg shadow-lg text-xs">
          <ol className="space-y-1 text-gray-600">
            <li>1. Tap the Share button (square with arrow)</li>
            <li>2. Scroll down and tap "Add to Home Screen"</li>
            <li>3. Tap "Add" to install the app</li>
          </ol>
        </div>
      )}
    </>
  );
}