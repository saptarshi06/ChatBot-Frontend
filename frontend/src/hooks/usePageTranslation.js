import { useEffect } from 'react';
import { translateBatch } from '../services/translate';
import { UI_STRINGS } from '../utils/uiStrings';

export const usePageTranslation = () => {
  const language = localStorage.getItem('appLanguage') || 'en';

  useEffect(() => {
    if (language === 'en') return;
    
    const translateStaticText = async () => {
      // Get all elements with data-i18n attribute
      const elements = document.querySelectorAll('[data-i18n]');
      const keys = Array.from(elements).map(el => el.getAttribute('data-i18n'));
      const texts = keys.map(key => UI_STRINGS[key] || key || '');
      const translations = await translateBatch(texts, language);

      elements.forEach((el, idx) => {
        const value = translations[idx] || texts[idx] || '';
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = value;
        } else {
          el.textContent = value;
        }
      });
    };
    
    translateStaticText();
  }, [language]);
};