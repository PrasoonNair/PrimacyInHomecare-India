import { useState, useEffect } from "react";

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

interface Translations {
  [key: string]: {
    [languageCode: string]: string;
  };
}

export const availableLanguages: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "हिंदी", nativeName: "हिंदी" },
  { code: "ml", name: "മലയാളം", nativeName: "മലയാളം" },
];

// Basic translations for common UI elements
const translations: Translations = {
  "dashboard": {
    "en": "Dashboard",
    "hi": "डैशबोर्ड",
    "ml": "ഡാഷ്ബോർഡ്"
  },
  "referrals": {
    "en": "Referrals",
    "hi": "रेफरल",
    "ml": "റഫറലുകൾ"
  },
  "care_teams": {
    "en": "Care Teams",
    "hi": "केयर टीम",
    "ml": "കെയർ ടീമുകൾ"
  },
  "reports": {
    "en": "Reports",
    "hi": "रिपोर्ट",
    "ml": "റിപ്പോർട്ടുകൾ"
  },
  "active_clients": {
    "en": "Active Clients",
    "hi": "सक्रिय ग्राहक",
    "ml": "സജീവ ക്ലയന്റുകൾ"
  },
  "pending_referrals": {
    "en": "Pending Referrals",
    "hi": "लंबित रेफरल",
    "ml": "തീർപ്പുകൽപ്പിക്കാത്ത റഫറലുകൾ"
  },
  "new_referral": {
    "en": "New Referral",
    "hi": "नया रेफरल",
    "ml": "പുതിയ റഫറൽ"
  },
  "search": {
    "en": "Search",
    "hi": "खोजें",
    "ml": "തിരയുക"
  },
  "logout": {
    "en": "Logout",
    "hi": "लॉग आउट",
    "ml": "ലോഗൗട്ട്"
  }
};

export function useI18n() {
  const [currentLanguage, setCurrentLanguage] = useState<string>(() => {
    // Get saved language from localStorage or default to English
    if (typeof window !== 'undefined') {
      return localStorage.getItem('preferred-language') || 'en';
    }
    return 'en';
  });

  const setLanguage = (languageCode: string) => {
    setCurrentLanguage(languageCode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred-language', languageCode);
    }
  };

  const t = (key: string): string => {
    return translations[key]?.[currentLanguage] || translations[key]?.["en"] || key;
  };

  useEffect(() => {
    // Set document language attribute
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLanguage;
    }
  }, [currentLanguage]);

  return {
    currentLanguage,
    setLanguage,
    t,
    availableLanguages,
  };
}