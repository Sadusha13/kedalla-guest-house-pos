import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const LanguageContext = createContext(null)

const STATUS_TRANSLATIONS = {
  AVAILABLE: { si: 'පවතී', en: 'Available' },
  RESERVED: { si: 'වෙන්කර ඇත', en: 'Reserved' },
  CONFIRMED: { si: 'තහවුරු කර ඇත', en: 'Confirmed' },
  OCCUPIED: { si: 'නවාතැන් ගෙන ඇත', en: 'Occupied' },
  CLEANING: { si: 'පිරිසිදු කරමින්', en: 'Cleaning' },
  MAINTENANCE: { si: 'නඩත්තු කටයුතු', en: 'Maintenance' },
  CHECKED_IN: { si: 'ඇතුළත් වී ඇත', en: 'Checked In' },
  CHECKED_OUT: { si: 'පිටවී ඇත', en: 'Checked Out' },
  CANCELLED: { si: 'අවලංගු කර ඇත', en: 'Cancelled' },
}

const ROOM_TYPE_TRANSLATIONS = {
  Single: { si: 'තනි කාමරය (Single)', en: 'Single' },
  Double: { si: 'ද්විත්ව කාමරය (Double)', en: 'Double' },
  Couple: { si: 'යුවළ කාමරය (Couple)', en: 'Couple' },
  Triple: { si: 'ත්‍රිත්ව කාමරය (Triple)', en: 'Triple' },
  Family: { si: 'පවුලේ කාමරය (Family)', en: 'Family' },
}

const ROLE_TRANSLATIONS = {
  OWNER: { si: 'හිමිකරු (OWNER)', en: 'OWNER' },
  STAFF: { si: 'කාර්ය මණ්ඩලය (STAFF)', en: 'STAFF' },
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('appLanguage')
    return saved === 'en' ? 'en' : 'si'
  })

  useEffect(() => {
    localStorage.setItem('appLanguage', language)
    document.documentElement.lang = language
    document.title =
      language === 'si'
        ? 'කැදැල්ල ගෙස්ට් හවුස් සහ POS'
        : 'Kedalla Guest House & POS'
  }, [language])

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang === 'en' ? 'en' : 'si')
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'si' ? 'en' : 'si'))
  }, [])

  const t = useCallback(
    (siText, enText) => (language === 'si' ? siText : enText),
    [language]
  )

  const getStatusLabel = useCallback(
    (status) => STATUS_TRANSLATIONS[status]?.[language] || status || '-',
    [language]
  )

  const getRoomTypeLabel = useCallback(
    (type) => ROOM_TYPE_TRANSLATIONS[type]?.[language] || type || '-',
    [language]
  )

  const getRoleLabel = useCallback(
    (role) => ROLE_TRANSLATIONS[role]?.[language] || role || '-',
    [language]
  )

  const locale = language === 'si' ? 'si-LK' : 'en-LK'
  const currencyPrefix = language === 'si' ? 'රු.' : 'LKR'

  return (
    <LanguageContext.Provider
      value={{
        language,
        isSinhala: language === 'si',
        setLanguage,
        toggleLanguage,
        t,
        locale,
        currencyPrefix,
        getStatusLabel,
        getRoomTypeLabel,
        getRoleLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
