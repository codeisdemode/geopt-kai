import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Check, Globe, Languages } from 'lucide-react';

// Supported languages
export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja' | 'pt' | 'ru' | 'ar' | 'hi' | 'ko';

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  rtl?: boolean;
}

// Language definitions with country flag emoji
export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇦🇪', rtl: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' }
];

// Popular languages to be shown at the top
export const POPULAR_LANGUAGES: LanguageCode[] = ['en', 'es', 'fr', 'de', 'zh'];

interface LanguageSelectorProps {
  onLanguageChange?: (language: Language) => void;
  className?: string;
  variant?: 'icon' | 'text' | 'full';
}

export function LanguageSelector({
  onLanguageChange,
  className = '',
  variant = 'full'
}: LanguageSelectorProps) {
  // Persist selected language in local storage
  const [selectedLang, setSelectedLang] = useLocalStorage<LanguageCode>('geopt-language', 'en');
  // Keep a reference to the currently selected language object
  const [currentLanguage, setCurrentLanguage] = useState<Language>(
    SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLang) || SUPPORTED_LANGUAGES[0]
  );
  
  // Update the document language attribute and direction when language changes
  useEffect(() => {
    const langObj = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLang);
    if (langObj) {
      document.documentElement.lang = langObj.code;
      document.documentElement.dir = langObj.rtl ? 'rtl' : 'ltr';
      setCurrentLanguage(langObj);
      
      // Notify parent component
      if (onLanguageChange) {
        onLanguageChange(langObj);
      }
    }
  }, [selectedLang, onLanguageChange]);
  
  // Handle language selection
  const handleSelectLanguage = (language: Language) => {
    setSelectedLang(language.code);
  };
  
  // Get label based on variant
  const getLabel = () => {
    switch (variant) {
      case 'icon':
        return (
          <Globe className="h-4 w-4" />
        );
      case 'text':
        return currentLanguage.name;
      case 'full':
      default:
        return (
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            <span className="hidden sm:inline">{currentLanguage.name}</span>
            <span className="inline sm:hidden">{currentLanguage.code.toUpperCase()}</span>
          </div>
        );
    }
  };
  
  // Split languages into popular and others
  const popularLanguages = SUPPORTED_LANGUAGES.filter(lang => 
    POPULAR_LANGUAGES.includes(lang.code)
  );
  
  const otherLanguages = SUPPORTED_LANGUAGES.filter(lang => 
    !POPULAR_LANGUAGES.includes(lang.code)
  );
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={className}
        >
          {getLabel()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Select Language</DropdownMenuLabel>
        
        {popularLanguages.map(lang => (
          <DropdownMenuItem 
            key={lang.code}
            onClick={() => handleSelectLanguage(lang)}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <span className="text-base">{lang.flag}</span>
              <span>{lang.nativeName}</span>
              <span className="text-gray-500 text-xs">({lang.name})</span>
            </div>
            {selectedLang === lang.code && (
              <Check className="h-4 w-4" />
            )}
          </DropdownMenuItem>
        ))}
        
        {otherLanguages.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>More Languages</DropdownMenuLabel>
            
            {otherLanguages.map(lang => (
              <DropdownMenuItem 
                key={lang.code}
                onClick={() => handleSelectLanguage(lang)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{lang.flag}</span>
                  <span>{lang.nativeName}</span>
                  <span className="text-gray-500 text-xs">({lang.name})</span>
                </div>
                {selectedLang === lang.code && (
                  <Check className="h-4 w-4" />
                )}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Simplified language context for translation support
// This is a basic implementation, a production app would use a more robust i18n library
type TranslationDictionary = Record<string, Record<LanguageCode, string>>;

const TRANSLATIONS: TranslationDictionary = {
  // Common terms
  'dashboard': {
    'en': 'Dashboard',
    'es': 'Panel de control',
    'fr': 'Tableau de bord',
    'de': 'Dashboard',
    'zh': '仪表板',
    'ja': 'ダッシュボード',
    'pt': 'Painel',
    'ru': 'Панель управления',
    'ar': 'لوحة القيادة',
    'hi': 'डैशबोर्ड',
    'ko': '대시보드'
  },
  'websites': {
    'en': 'Websites',
    'es': 'Sitios web',
    'fr': 'Sites web',
    'de': 'Webseiten',
    'zh': '网站',
    'ja': 'ウェブサイト',
    'pt': 'Sites',
    'ru': 'Веб-сайты',
    'ar': 'مواقع الويب',
    'hi': 'वेबसाइट',
    'ko': '웹사이트'
  },
  'settings': {
    'en': 'Settings',
    'es': 'Configuración',
    'fr': 'Paramètres',
    'de': 'Einstellungen',
    'zh': '设置',
    'ja': '設定',
    'pt': 'Configurações',
    'ru': 'Настройки',
    'ar': 'الإعدادات',
    'hi': 'सेटिंग्स',
    'ko': '설정'
  },
  'save': {
    'en': 'Save',
    'es': 'Guardar',
    'fr': 'Enregistrer',
    'de': 'Speichern',
    'zh': '保存',
    'ja': '保存',
    'pt': 'Salvar',
    'ru': 'Сохранить',
    'ar': 'حفظ',
    'hi': 'सहेजें',
    'ko': '저장'
  },
  'cancel': {
    'en': 'Cancel',
    'es': 'Cancelar',
    'fr': 'Annuler',
    'de': 'Abbrechen',
    'zh': '取消',
    'ja': 'キャンセル',
    'pt': 'Cancelar',
    'ru': 'Отмена',
    'ar': 'إلغاء',
    'hi': 'रद्द करें',
    'ko': '취소'
  },
  // More translations...
};

// Translation hook for component-level translations
export function useTranslation() {
  const [language, setLanguage] = useLocalStorage<LanguageCode>('geopt-language', 'en');
  
  const t = (key: string, fallback?: string): string => {
    if (TRANSLATIONS[key] && TRANSLATIONS[key][language]) {
      return TRANSLATIONS[key][language];
    }
    return fallback || key;
  };
  
  return { t, language, setLanguage };
}

// Text direction hook for RTL support
export function useTextDirection() {
  const [language] = useLocalStorage<LanguageCode>('geopt-language', 'en');
  const langObj = SUPPORTED_LANGUAGES.find(lang => lang.code === language);
  const isRtl = langObj?.rtl || false;
  
  return { isRtl };
}