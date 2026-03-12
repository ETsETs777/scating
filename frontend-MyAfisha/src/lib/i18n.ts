import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import ru from "./locales/ru.json";
import en from "./locales/en.json";
import de from "./locales/de.json";

const LOCALE_KEY = "myafisha-locale";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: false,
    resources: {
      ru: { translation: ru },
      en: { translation: en },
      de: { translation: de }
    },
    fallbackLng: "ru",
    supportedLngs: ["ru", "en", "de"],
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: LOCALE_KEY,
      caches: ["localStorage"]
    }
  });

export const LOCALE_STORAGE_KEY = LOCALE_KEY;
export default i18n;
