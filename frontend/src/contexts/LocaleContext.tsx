import React, { createContext, useState, useEffect, ReactNode } from 'react';
import i18n from '../locales/i18n';
import { getItem, setItem } from '../utils/storage';
import { DEFAULT_LOCALE } from '../constants/config';

const LOCALE_KEY = '@klp_locale';

interface LocaleContextType {
  locale: string;
  changeLocale: (locale: string) => Promise<void>;
}

export const LocaleContext = createContext<LocaleContextType>({
  locale: DEFAULT_LOCALE,
  changeLocale: async () => {},
});

interface LocaleProviderProps {
  children: ReactNode;
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({ children }) => {
  const [locale, setLocale] = useState(DEFAULT_LOCALE);

  useEffect(() => {
    loadLocalePreference();
  }, []);

  const loadLocalePreference = async () => {
    const saved = await getItem(LOCALE_KEY);
    if (saved) {
      setLocale(saved);
      await i18n.changeLanguage(saved);
    }
  };

  const changeLocale = async (newLocale: string) => {
    setLocale(newLocale);
    await i18n.changeLanguage(newLocale);
    await setItem(LOCALE_KEY, newLocale);
  };

  return (
    <LocaleContext.Provider value={{ locale, changeLocale }}>
      {children}
    </LocaleContext.Provider>
  );
};
