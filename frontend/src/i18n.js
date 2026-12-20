import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from './locales/en/translation.json';
import translationHI from './locales/hi/translation.json';

const resources = {
  en: {
    translation: translationEN
  },
  hi: {
    translation: translationHI
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi'],
    load: 'languageOnly',
    lng: localStorage.getItem('language') === 'hi' ? 'hi' : 'en',
    interpolation: {
      escapeValue: false
    }
  });

const updateDocumentLanguage = (language) => {
  document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  document.title = i18n.t('header.title');
};

updateDocumentLanguage(i18n.language);
i18n.on('languageChanged', updateDocumentLanguage);

export default i18n;
