import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { LocaleContext } from '../contexts/LocaleContext';

export const useLocale = () => {
  const context = useContext(LocaleContext);
  const { t } = useTranslation();

  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }

  return {
    locale: context.locale,
    changeLocale: context.changeLocale,
    t,
  };
};
