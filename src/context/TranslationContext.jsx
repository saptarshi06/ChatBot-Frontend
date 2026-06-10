import { createContext, useContext, useState, useEffect } from 'react';
import { translateBatch } from '../services/translate';

const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('appLanguage') || 'en';
  });
  const [isTranslating, setIsTranslating] = useState(false);

  // Save language to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('appLanguage', language);
  }, [language]);

  const changeLanguage = async (newLang, uiStrings, chatMessages, updateUiCallback, updateMessagesCallback) => {
    if (newLang === language) return;
    
    setIsTranslating(true);
    
    try {
      // 1. Translate UI strings
      const originalUiValues = Object.values(uiStrings);
      const translatedUiValues = await translateBatch(originalUiValues, newLang);
      const newUiMap = {};
      Object.keys(uiStrings).forEach((key, idx) => {
        newUiMap[key] = translatedUiValues[idx];
      });
      updateUiCallback(newUiMap);
      
      // 2. Translate chat messages (only content property)
      if (chatMessages && chatMessages.length > 0) {
        const messagesContent = chatMessages.map(msg => msg.content);
        const translatedContents = await translateBatch(messagesContent, newLang);
        const newMessages = chatMessages.map((msg, idx) => ({
          ...msg,
          content: translatedContents[idx],
        }));
        updateMessagesCallback(newMessages);
      }
      
      setLanguage(newLang);
    } catch (error) {
      console.error('Failed to translate:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <TranslationContext.Provider value={{ language, isTranslating, changeLanguage }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => useContext(TranslationContext);