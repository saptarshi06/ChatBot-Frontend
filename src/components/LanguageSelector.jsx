import { useState, useEffect } from 'react';
import { translateBatch } from '../services/translate';
import { UI_STRINGS } from '../utils/uiStrings';

export default function LanguageSelector({ onLanguageChange, currentLang }) {
  const [isTranslating, setIsTranslating] = useState(false);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'de', name: 'German' },
    { code: 'ja', name: 'Japanese' },
  ];

  // Function to translate or restore static UI elements
  const translatePage = async (langCode) => {
    setIsTranslating(true);
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'translation-loading';
    loadingDiv.textContent = 'Translating page...';
    document.body.appendChild(loadingDiv);

    try {
      const elements = document.querySelectorAll('[data-i18n]');
      if (elements.length === 0) return;

      const keys = Array.from(elements).map(el => el.getAttribute('data-i18n'));
      const texts = keys.map(key => UI_STRINGS[key] || key || '');

      if (langCode === 'en') {
        // Restore original English strings from UI_STRINGS
        elements.forEach((el, idx) => {
          const value = texts[idx] || '';
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = value;
          } else {
            el.textContent = value;
          }
        });
      } else {
        const translations = await translateBatch(texts, langCode);
        elements.forEach((el, idx) => {
          const value = translations[idx] || texts[idx] || '';
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = value;
          } else {
            el.textContent = value;
          }
        });
      }
    } catch (error) {
      console.error('Translation error:', error);
    } finally {
      setIsTranslating(false);
      loadingDiv.remove();
    }
  };

  // Translate on mount if stored language is not English
  useEffect(() => {
    if (currentLang !== 'en') {
      translatePage(currentLang);
    }
  }, []); // Empty dependency array = run once after mount

  const handleLanguageChange = async (e) => {
    const langCode = e.target.value;
    if (langCode === currentLang || isTranslating) return;
    
    localStorage.setItem('appLanguage', langCode);
    await translatePage(langCode);
    if (onLanguageChange) onLanguageChange(langCode);
    // Notify other parts of the app (chat context, etc.) about language change
    try {
      window.dispatchEvent(new CustomEvent('appLanguageChanged', { detail: langCode }));
    } catch (err) {
      // ignore
    }
    // No page reload needed for login/signup
  };

  return (
    <div className="language-selector">
      <select 
        value={currentLang} 
        onChange={handleLanguageChange}
        disabled={isTranslating}
        className="lang-dropdown"
      >
        {languages.map(lang => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}