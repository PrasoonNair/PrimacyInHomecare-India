import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe, Volume2, Languages, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  supported: boolean;
}

const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', supported: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳', supported: true },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🏳️', supported: true },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🏳️', supported: true },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🏳️', supported: true },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🏳️', supported: true },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🏳️', supported: true },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🏳️', supported: true },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🏳️', supported: true },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🏳️', supported: true },
];

const translations = {
  en: {
    welcome: 'Welcome to CMS India',
    dashboard: 'Dashboard',
    patients: 'Patients',
    appointments: 'Appointments',
    reports: 'Reports',
    settings: 'Settings',
    logout: 'Logout',
    newPatient: 'New Patient',
    schedule: 'Schedule',
    invoice: 'Invoice'
  },
  hi: {
    welcome: 'CMS इंडिया में आपका स्वागत है',
    dashboard: 'डैशबोर्ड',
    patients: 'मरीज़',
    appointments: 'नियुक्तियाँ',
    reports: 'रिपोर्ट',
    settings: 'सेटिंग्स',
    logout: 'लॉग आउट',
    newPatient: 'नया मरीज़',
    schedule: 'अनुसूची',
    invoice: 'चालान'
  },
  mr: {
    welcome: 'CMS इंडिया मध्ये आपले स्वागत आहे',
    dashboard: 'डॅशबोर्ड',
    patients: 'रुग्ण',
    appointments: 'भेटी',
    reports: 'अहवाल',
    settings: 'सेटिंग्ज',
    logout: 'लॉग आउट',
    newPatient: 'नवीन रुग्ण',
    schedule: 'वेळापत्रक',
    invoice: 'बिल'
  },
  ta: {
    welcome: 'CMS இந்தியாவிற்கு வரவேற்கிறோம்',
    dashboard: 'டாஷ்போர்டு',
    patients: 'நோயாளிகள்',
    appointments: 'சந்திப்புகள்',
    reports: 'அறிக்கைகள்',
    settings: 'அமைப்புகள்',
    logout: 'வெளியேறு',
    newPatient: 'புதிய நோயாளி',
    schedule: 'அட்டவணை',
    invoice: 'விலைப்பட்டியல்'
  }
};

export function MultiLanguageSupport() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isPlaying, setIsPlaying] = useState(false);

  const handleLanguageChange = (langCode: string) => {
    setSelectedLanguage(langCode);
    // In production, this would update the entire app's language
    console.log('Language changed to:', langCode);
  };

  const playAudio = (text: string) => {
    setIsPlaying(true);
    // Use Web Speech API for text-to-speech
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage === 'hi' ? 'hi-IN' : 
                       selectedLanguage === 'ta' ? 'ta-IN' : 
                       selectedLanguage === 'mr' ? 'mr-IN' : 'en-IN';
      utterance.onend = () => setIsPlaying(false);
      speechSynthesis.speak(utterance);
    }
  };

  const currentTranslations = translations[selectedLanguage as keyof typeof translations] || translations.en;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Multi-Language Support
            </span>
            <Badge className="bg-green-500">
              {languages.filter(l => l.supported).length} Languages
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Language Selector */}
          <div>
            <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-full" data-testid="select-language">
                <SelectValue placeholder="Select Language" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    <div className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                      <span className="text-gray-500">({lang.nativeName})</span>
                      {lang.supported && <CheckCircle className="h-3 w-3 text-green-500 ml-auto" />}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Translation Preview */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Languages className="h-4 w-4" />
              Translation Preview
            </h3>
            <div className="space-y-2">
              {Object.entries(currentTranslations).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-2 bg-white rounded border">
                  <div>
                    <p className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                    <p className="text-sm text-gray-600">{value}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => playAudio(value)}
                    disabled={isPlaying}
                    data-testid={`button-play-${key}`}
                  >
                    <Volume2 className={`h-4 w-4 ${isPlaying ? 'text-blue-500 animate-pulse' : ''}`} />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Regional Language Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-500">Hindi Users</p>
                <p className="text-lg font-bold">42%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-500">Regional Languages</p>
                <p className="text-lg font-bold">35%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-500">English Users</p>
                <p className="text-lg font-bold">23%</p>
              </CardContent>
            </Card>
          </div>

          {/* Voice Input Support */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Voice Input Available</h4>
            <p className="text-sm text-blue-700 mb-3">
              Users can input data using voice commands in their preferred language
            </p>
            <div className="flex flex-wrap gap-2">
              {['Hindi', 'Tamil', 'Telugu', 'Marathi', 'Gujarati'].map((lang) => (
                <Badge key={lang} variant="outline" className="bg-white">
                  {lang} Voice Input
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}