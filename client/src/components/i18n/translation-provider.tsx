import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { 
  LanguageCode, 
  Language, 
  SUPPORTED_LANGUAGES,
  useTranslation,
  useTextDirection 
} from './language-selector';

interface TranslationContextType {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  isRtl: boolean;
  languageObj: Language;
  supportedLanguages: Language[];
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export interface TranslationProviderProps {
  children: ReactNode;
  defaultLanguage?: LanguageCode;
}

export function TranslationProvider({
  children,
  defaultLanguage = 'en'
}: TranslationProviderProps) {
  const { t, language, setLanguage } = useTranslation();
  const { isRtl } = useTextDirection();
  
  // Get the full language object
  const languageObj = SUPPORTED_LANGUAGES.find(lang => lang.code === language) || 
                      SUPPORTED_LANGUAGES.find(lang => lang.code === 'en')!;
  
  // Set HTML document attributes for language and direction
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    
    // Also add a data attribute for styling RTL-specific CSS
    document.documentElement.setAttribute('data-direction', isRtl ? 'rtl' : 'ltr');
  }, [language, isRtl]);
  
  const value = {
    language,
    setLanguage,
    t,
    isRtl,
    languageObj,
    supportedLanguages: SUPPORTED_LANGUAGES
  };
  
  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

// Custom hook to use the translation context
export function useTranslationContext() {
  const context = useContext(TranslationContext);
  
  if (context === undefined) {
    throw new Error('useTranslationContext must be used within a TranslationProvider');
  }
  
  return context;
}

// Component to conditionally render content based on the current language
interface TranslateProps {
  children: ReactNode;
  id: string;
  fallback?: string;
}

export function Translate({ children, id, fallback }: TranslateProps) {
  const { t } = useTranslationContext();
  
  // If id exists in translations, use it, otherwise use children or fallback
  const translation = t(id, fallback);
  
  if (translation !== id) {
    return <>{translation}</>;
  }
  
  return <>{children}</>;
}

// Component for language-specific content
interface LanguageContentProps {
  children: ReactNode;
  languages: LanguageCode[];
}

export function LanguageContent({ children, languages }: LanguageContentProps) {
  const { language } = useTranslationContext();
  
  // Only render the children if the current language is in the languages array
  if (languages.includes(language)) {
    return <>{children}</>;
  }
  
  return null;
}

// Helper for creating text with proper direction based on language
export function DirectionalText({ 
  text, 
  forceDirection 
}: { 
  text: string; 
  forceDirection?: 'ltr' | 'rtl' 
}) {
  const { isRtl } = useTranslationContext();
  const direction = forceDirection || (isRtl ? 'rtl' : 'ltr');
  
  return (
    <span dir={direction} style={{ unicodeBidi: 'embed' }}>
      {text}
    </span>
  );
}