/**
 * Translate text using MyMemory API (free, no CORS, no key required)
 * @param {string} text - Text to translate
 * @param {string} targetLang - Target language code (de, ja, etc.)
 * @returns {Promise<string>} - Translated text
 */
export const translateText = async (text, targetLang, sourceLang = null) => {
  if (!text) return text;

  // If sourceLang not provided, do a simple heuristic detection
  const detectLanguage = (str) => {
    // Japanese characters (Hiragana/Katakana/Kanji)
    if (/[一-龯ぁ-ゔァ-ヴー]/.test(str)) return 'ja';
    // German specific characters
    if (/[äöüßÄÖÜ]/.test(str)) return 'de';
    // Default to English for latin-only strings
    return 'en';
  };

  try {
    const src = sourceLang || detectLanguage(text);
    if (src === targetLang) return text; // already in target language

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${src}|${targetLang}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const translated = data.responseData?.translatedText;
    return translated && translated !== text ? translated : text;
  } catch (error) {
    console.error('Translation error:', error);
    return text;
  }
};

/**
 * Translate multiple texts in batch (parallel requests)
 * @param {string[]} texts - Array of strings to translate
 * @param {string} targetLang - Target language code
 * @returns {Promise<string[]>} - Translated texts
 */
export const translateBatch = async (texts, targetLang, sourceLang = null) => {
  return Promise.all(texts.map(text => translateText(text, targetLang, sourceLang)));
};