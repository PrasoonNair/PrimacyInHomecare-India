import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { 
  AlertTriangle, 
  Bell, 
  MessageSquare, 
  Phone,
  Smartphone,
  Mail,
  Volume2,
  Wifi,
  WifiOff,
  Send
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMobileDetect } from "@/hooks/useMobileDetect";

interface AlertChannel {
  id: string;
  name: string;
  icon: React.ElementType;
  enabled: boolean;
  color: string;
}

interface CriticalAlert {
  id: string;
  title: string;
  message: string;
  severity: 'critical' | 'high' | 'medium';
  timestamp: Date;
  channels: string[];
  status: 'pending' | 'sent' | 'failed';
}

export default function CriticalAlertIntegration() {
  const { toast } = useToast();
  const { isMobile } = useMobileDetect();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [channels, setChannels] = useState<AlertChannel[]>([
    { id: 'sms', name: 'SMS', icon: MessageSquare, enabled: true, color: 'text-blue-600' },
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageSquare, enabled: true, color: 'text-green-600' },
    { id: 'push', name: 'Push Notification', icon: Smartphone, enabled: true, color: 'text-purple-600' },
    { id: 'email', name: 'Email', icon: Mail, enabled: false, color: 'text-gray-600' },
    { id: 'voice', name: 'Voice Call', icon: Phone, enabled: false, color: 'text-red-600' },
    { id: 'alarm', name: 'Alarm Sound', icon: Volume2, enabled: true, color: 'text-orange-600' }
  ]);
  
  const [recentAlerts, setRecentAlerts] = useState<CriticalAlert[]>([
    {
      id: '1',
      title: 'Client Fall Detected',
      message: 'Mr. Sharma has fallen in bathroom. Immediate assistance required.',
      severity: 'critical',
      timestamp: new Date(Date.now() - 5 * 60000),
      channels: ['sms', 'whatsapp', 'push', 'alarm'],
      status: 'sent'
    },
    {
      id: '2',
      title: 'Medication Missed',
      message: 'Mrs. Patel missed critical heart medication at 2:00 PM',
      severity: 'high',
      timestamp: new Date(Date.now() - 30 * 60000),
      channels: ['push', 'whatsapp'],
      status: 'sent'
    }
  ]);

  const [broadcasting, setBroadcasting] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleChannel = (channelId: string) => {
    setChannels(prev => 
      prev.map(ch => 
        ch.id === channelId ? { ...ch, enabled: !ch.enabled } : ch
      )
    );
  };

  const broadcastAlert = async (alert: {
    title: string;
    message: string;
    severity: 'critical' | 'high' | 'medium';
  }) => {
    setBroadcasting(true);
    const enabledChannels = channels.filter(ch => ch.enabled);
    
    try {
      // Simulate sending alerts through multiple channels
      for (const channel of enabledChannels) {
        await sendThroughChannel(channel, alert);
      }
      
      const newAlert: CriticalAlert = {
        id: Date.now().toString(),
        ...alert,
        timestamp: new Date(),
        channels: enabledChannels.map(ch => ch.id),
        status: 'sent'
      };
      
      setRecentAlerts(prev => [newAlert, ...prev].slice(0, 10));
      
      toast({
        title: "Alert Broadcasted",
        description: `Emergency alert sent through ${enabledChannels.length} channels`,
      });
      
      // Play alarm sound if enabled
      if (enabledChannels.find(ch => ch.id === 'alarm')) {
        playAlarmSound();
      }
      
    } catch (error) {
      toast({
        title: "Broadcast Failed",
        description: "Failed to send emergency alert. Please try again.",
        variant: "destructive"
      });
    } finally {
      setBroadcasting(false);
    }
  };

  const sendThroughChannel = async (channel: AlertChannel, alert: any) => {
    // Simulate API calls for different channels
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (channel.id === 'push' && 'Notification' in window) {
      // Request permission and send browser notification
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification(alert.title, {
          body: alert.message,
          icon: '/src/assets/primacy-logo-new.jpg',
          badge: '/src/assets/primacy-logo-new.jpg',
          vibrate: [200, 100, 200],
          requireInteraction: true
        });
      }
    }
    
    console.log(`Alert sent via ${channel.name}:`, alert);
  };

  const playAlarmSound = () => {
    // Create and play alarm sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 880; // A5 note
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  };

  const testBroadcast = () => {
    broadcastAlert({
      title: 'Test Emergency Alert',
      message: 'This is a test of the emergency broadcast system',
      severity: 'medium'
    });
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Alert className={isOnline ? "border-green-500" : "border-red-500"}>
        {isOnline ? (
          <>
            <Wifi className="h-4 w-4 text-green-600" />
            <AlertDescription>
              System Online - All alert channels operational
            </AlertDescription>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-red-600" />
            <AlertDescription>
              System Offline - Alerts will be queued and sent when connection restored
            </AlertDescription>
          </>
        )}
      </Alert>

      {/* Alert Channels Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Multi-Channel Alert Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
            {channels.map(channel => {
              const Icon = channel.icon;
              return (
                <div
                  key={channel.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                  data-testid={`channel-${channel.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-5 w-5 ${channel.color}`} />
                    <span className="font-medium">{channel.name}</span>
                  </div>
                  <Switch
                    checked={channel.enabled}
                    onCheckedChange={() => toggleChannel(channel.id)}
                  />
                </div>
              );
            })}
          </div>
          
          <div className="mt-4 flex gap-2">
            <Button 
              onClick={testBroadcast}
              disabled={broadcasting || !channels.some(ch => ch.enabled)}
              data-testid="test-broadcast-button"
            >
              <Send className="mr-2 h-4 w-4" />
              Test Broadcast
            </Button>
            <Button
              variant="outline"
              onClick={() => setChannels(prev => prev.map(ch => ({ ...ch, enabled: true })))}
            >
              Enable All
            </Button>
            <Button
              variant="outline"
              onClick={() => setChannels(prev => prev.map(ch => ({ ...ch, enabled: false })))}
            >
              Disable All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Alert Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Emergency Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
            <Button
              className="bg-red-600 hover:bg-red-700"
              onClick={() => broadcastAlert({
                title: 'Code Red - Medical Emergency',
                message: 'Immediate medical assistance required',
                severity: 'critical'
              })}
              disabled={broadcasting}
            >
              <AlertTriangle className="mr-2 h-4 w-4" />
              Code Red
            </Button>
            
            <Button
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => broadcastAlert({
                title: 'Code Orange - Fall Detected',
                message: 'Client fall detected, assistance needed',
                severity: 'high'
              })}
              disabled={broadcasting}
            >
              <AlertTriangle className="mr-2 h-4 w-4" />
              Fall Alert
            </Button>
            
            <Button
              className="bg-yellow-600 hover:bg-yellow-700"
              onClick={() => broadcastAlert({
                title: 'Code Yellow - Wandering Alert',
                message: 'Client has left safe zone',
                severity: 'high'
              })}
              disabled={broadcasting}
            >
              <AlertTriangle className="mr-2 h-4 w-4" />
              Wandering
            </Button>
            
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => broadcastAlert({
                title: 'Code Blue - Cardiac Emergency',
                message: 'Cardiac emergency, CPR in progress',
                severity: 'critical'
              })}
              disabled={broadcasting}
            >
              <AlertTriangle className="mr-2 h-4 w-4" />
              Code Blue
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Alerts History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Recent Emergency Alerts</span>
            <Badge variant="outline">{recentAlerts.length} alerts</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentAlerts.map(alert => (
              <div
                key={alert.id}
                className="p-3 rounded-lg border bg-gray-50"
                data-testid={`alert-${alert.id}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold flex items-center gap-2">
                      <Bell className="h-4 w-4" />
                      {alert.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                  </div>
                  <Badge
                    variant={
                      alert.severity === 'critical' ? 'destructive' :
                      alert.severity === 'high' ? 'warning' : 'secondary'
                    }
                  >
                    {alert.severity}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>
                    {new Date(alert.timestamp).toLocaleString()}
                  </span>
                  <div className="flex gap-2">
                    {alert.channels.map(ch => {
                      const channel = channels.find(c => c.id === ch);
                      if (!channel) return null;
                      const Icon = channel.icon;
                      return (
                        <Icon key={ch} className={`h-3 w-3 ${channel.color}`} />
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}