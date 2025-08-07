import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '@/i18n/translations';
import { useAuth } from '@/hooks/useAuth';

type Language = 'en' | 'hi' | 'ml';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  translations: typeof translations.en;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<Language>('en');

  // Load saved language preference or use default based on role
  useEffect(() => {
    const savedLanguage = localStorage.getItem('preferredLanguage') as Language;
    
    if (savedLanguage && ['en', 'hi', 'ml'].includes(savedLanguage)) {
      setLanguageState(savedLanguage);
    } else {
      // Default to English for client, family member, and care team roles
      const defaultLanguage = 'en';
      setLanguageState(defaultLanguage);
    }
  }, [user]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('preferredLanguage', lang);
    
    // Update HTML lang attribute for accessibility
    document.documentElement.lang = lang;
    
    // Update direction for RTL languages if needed (Hindi is LTR)
    document.documentElement.dir = 'ltr';
  };

  // Translation function with nested key support
  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English if key not found
        value = translations.en;
        for (const fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            return key; // Return key if translation not found
          }
        }
        break;
      }
    }
    
    return typeof value === 'string' ? value : key;
  };

  const contextValue: LanguageContextType = {
    language,
    setLanguage,
    t,
    translations: translations[language]
  };

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}