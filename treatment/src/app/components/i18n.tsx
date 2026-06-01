import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import translationEnglish from "../lang/en.json";
import translationFrench from "../lang/fr.json"
import translationGerman from "../lang/de.json";
import translationSpanish from "../lang/es.json";
import translationPortuguese from "../lang/pt.json";
import translationChinese from "../lang/zh-CN.json";
import { initReactI18next } from "react-i18next/initReactI18next";
const options = {
    order: ['querystring', 'navigator'],
    lookupQuerystring: 'lng'
}
i18n.use(initReactI18next).use(LanguageDetector).use(initReactI18next).init({
    detection: options,
    resources: {
        en: {
            translation: translationEnglish
        },
        fr: {
            translation: translationFrench
        },
        de: {
            translation: translationGerman
        },
        es: {
            translation: translationSpanish
        },
        pt: {
            translation: translationPortuguese
        },
        'zh-CN': {
            translation: translationChinese
        }
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr','de', 'es', 'pt', 'zh-CN'],
    interpolation: {
        escapeValue: false,
    },
    
    debug: false,
})

export default i18n;