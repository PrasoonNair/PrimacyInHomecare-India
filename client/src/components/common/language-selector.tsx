import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";

export default function LanguageSelector() {
  const { currentLanguage, setLanguage, availableLanguages } = useI18n();

  const handleLanguageChange = (languageCode: string) => {
    setLanguage(languageCode);
    
    // Apply font classes based on language
    const body = document.body;
    body.classList.remove('font-hindi', 'font-malayalam');
    
    if (languageCode === 'hi') {
      body.classList.add('font-hindi');
    } else if (languageCode === 'ml') {
      body.classList.add('font-malayalam');
    }
  };

  return (
    <div className="relative">
      <Select 
        value={currentLanguage} 
        onValueChange={handleLanguageChange}
      >
        <SelectTrigger 
          className="bg-gray-100 border-0 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:bg-white min-w-[100px]"
          data-testid="select-language"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {availableLanguages.map((lang: any) => (
            <SelectItem 
              key={lang.code} 
              value={lang.code}
              data-testid={`language-option-${lang.code}`}
            >
              {lang.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
