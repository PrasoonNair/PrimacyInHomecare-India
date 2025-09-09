import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Send, Clock, CheckCircle, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WhatsAppTemplate {
  id: string;
  name: string;
  content: string;
  variables: string[];
  language: 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'gu' | 'bn';
}

export function WhatsAppIntegration() {
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('+91');
  const [message, setMessage] = useState<string>('');
  const [sending, setSending] = useState(false);

  // Pre-defined templates in multiple languages
  const templates: WhatsAppTemplate[] = [
    {
      id: 'appointment-reminder-en',
      name: 'Appointment Reminder (English)',
      content: 'Dear {name}, this is a reminder for your appointment tomorrow at {time}. Please confirm by replying YES.',
      variables: ['name', 'time'],
      language: 'en'
    },
    {
      id: 'appointment-reminder-hi',
      name: 'Appointment Reminder (हिंदी)',
      content: 'प्रिय {name}, यह कल {time} बजे आपकी नियुक्ति के लिए एक अनुस्मारक है। कृपया YES भेजकर पुष्टि करें।',
      variables: ['name', 'time'],
      language: 'hi'
    },
    {
      id: 'payment-reminder',
      name: 'Payment Reminder',
      content: 'Dear {name}, your invoice of ₹{amount} is pending. Pay now using UPI: {upi_id}',
      variables: ['name', 'amount', 'upi_id'],
      language: 'en'
    },
    {
      id: 'medicine-reminder',
      name: 'Medicine Reminder',
      content: 'Dear {name}, please remember to take your {medicine} at {time}. Stay healthy!',
      variables: ['name', 'medicine', 'time'],
      language: 'en'
    },
    {
      id: 'visit-complete',
      name: 'Visit Completion',
      content: 'Dear {name}, your caregiver has completed today\'s visit. Rate your experience: {feedback_link}',
      variables: ['name', 'feedback_link'],
      language: 'en'
    }
  ];

  const sendWhatsAppMessage = async () => {
    setSending(true);
    
    try {
      // In production, this would call WhatsApp Business API
      // For now, we'll use WhatsApp Web URL scheme
      const formattedNumber = phoneNumber.replace(/[^0-9]/g, '');
      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
      
      window.open(whatsappUrl, '_blank');
      
      toast({
        title: "Message Prepared",
        description: "WhatsApp message window opened",
      });
      
      // Log for analytics
      console.log('WhatsApp message sent:', {
        to: phoneNumber,
        template: selectedTemplate,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send WhatsApp message",
        variant: "destructive"
      });
    } finally {
      setSending(false);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setMessage(template.content);
    }
  };

  const bulkMessageCampaigns = [
    { name: 'Morning Medicine Reminders', recipients: 145, scheduled: '8:00 AM', status: 'active' },
    { name: 'Payment Due Alerts', recipients: 32, scheduled: '10:00 AM', status: 'pending' },
    { name: 'Weekend Visit Confirmations', recipients: 78, scheduled: 'Friday 6:00 PM', status: 'scheduled' }
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-green-600" />
            WhatsApp Business Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                data-testid="input-phone"
              />
            </div>
            <div>
              <Label htmlFor="template">Message Template</Label>
              <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                <SelectTrigger id="template" data-testid="select-template">
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map(template => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Type your message or select a template"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="font-mono text-sm"
              data-testid="textarea-message"
            />
            <p className="text-xs text-gray-500 mt-1">
              Variables: Use {'{variable}'} format for dynamic content
            </p>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-schedule">
                <Clock className="h-4 w-4 mr-1" />
                Schedule
              </Button>
              <Button variant="outline" size="sm" data-testid="button-bulk-send">
                <Users className="h-4 w-4 mr-1" />
                Bulk Send
              </Button>
            </div>
            <Button 
              onClick={sendWhatsAppMessage} 
              disabled={!phoneNumber || !message || sending}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-send"
            >
              <Send className="h-4 w-4 mr-1" />
              {sending ? 'Sending...' : 'Send WhatsApp'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bulk Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {bulkMessageCampaigns.map((campaign, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">{campaign.name}</p>
                  <p className="text-xs text-gray-500">
                    {campaign.recipients} recipients • {campaign.scheduled}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {campaign.status === 'active' && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                  {campaign.status === 'pending' && (
                    <Clock className="h-4 w-4 text-yellow-500" />
                  )}
                  <span className="text-xs font-medium capitalize">{campaign.status}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}