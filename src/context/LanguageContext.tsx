import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getProfileData, type Language } from '@/data/profile'
import { UI_TRANSLATIONS } from '@/i18n/translations'
import { LanguageContext } from '@/hooks/useLanguage'

const LANGUAGE_STORAGE_KEY = 'portfolio_language'

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'pt'
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === 'pt' || stored === 'en') {
      return stored
    }
  } catch {
    // Ignore storage access errors
  }
  return 'pt'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en'
    document.title = UI_TRANSLATIONS[language].metaTitle
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch {
      // Ignore storage quota errors
    }
  }, [language])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'pt' ? 'en' : 'pt'))
  }, [])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t: UI_TRANSLATIONS[language],
      profile: getProfileData(language),
    }),
    [language, setLanguage, toggleLanguage],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
