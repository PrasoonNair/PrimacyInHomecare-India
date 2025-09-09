import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Phone, MessageSquare, Calendar, FileText, 
  IndianRupee, Users, Stethoscope, Clock,
  QrCode, Smartphone, Globe, Mic
} from 'lucide-react';

export function QuickActions() {
  const [isListening, setIsListening] = useState(false);

  // Voice command in Hindi/English
  const startVoiceCommand = () => {
    setIsListening(true);
    // Voice recognition API integration
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN'; // Hindi as primary, can switch to en-IN
      recognition.start();
      
      recognition.onresult = (event: any) => {
        const command = event.results[0][0].transcript;
        processVoiceCommand(command);
        setIsListening(false);
      };
    }
  };

  const processVoiceCommand = (command: string) => {
    // Process Hindi/English commands
    console.log('Voice command:', command);
  };

  const quickActions = [
    {
      title: 'WhatsApp Patient',
      icon: <MessageSquare className="h-5 w-5" />,
      color: 'bg-green-500',
      action: () => window.open('https://wa.me/91'),
      description: 'Send appointment reminder'
    },
    {
      title: 'UPI Payment',
      icon: <QrCode className="h-5 w-5" />,
      color: 'bg-purple-500',
      action: () => console.log('Open UPI'),
      description: 'Collect payment via UPI'
    },
    {
      title: 'Aadhaar Verify',
      icon: <FileText className="h-5 w-5" />,
      color: 'bg-orange-500',
      action: () => console.log('Aadhaar verification'),
      description: 'Quick KYC verification'
    },
    {
      title: 'Call Patient',
      icon: <Phone className="h-5 w-5" />,
      color: 'bg-blue-500',
      action: () => console.log('Initiate call'),
      description: 'Direct dial from system'
    },
    {
      title: 'GST Invoice',
      icon: <IndianRupee className="h-5 w-5" />,
      color: 'bg-yellow-500',
      action: () => console.log('Generate GST invoice'),
      description: 'Auto-generate with GST'
    },
    {
      title: 'Schedule Visit',
      icon: <Calendar className="h-5 w-5" />,
      color: 'bg-indigo-500',
      action: () => console.log('Quick schedule'),
      description: 'Smart slot suggestion'
    }
  ];

  return (
    <Card className="mb-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={startVoiceCommand}
            className={isListening ? 'bg-red-50 border-red-500' : ''}
            data-testid="button-voice-command"
          >
            <Mic className={`h-4 w-4 mr-1 ${isListening ? 'text-red-500 animate-pulse' : ''}`} />
            {isListening ? 'Listening...' : 'Voice Command'}
          </Button>
          <Badge variant="outline" className="ml-2">
            <Globe className="h-3 w-3 mr-1" />
            हिंदी
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={action.action}
              className="flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-colors group"
              data-testid={`quick-action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className={`${action.color} p-3 rounded-full text-white mb-2 group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <span className="text-xs font-medium text-center">{action.title}</span>
              <span className="text-xs text-gray-500 text-center mt-1">{action.description}</span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}