import { catalog, copy } from './translations.mjs';
import { extra } from './translations-extra.mjs';
import { openlabLanguageNames, openlabTranslations } from './openlab-languages.mjs';

// Site: the same 14 languages as the StreamLab app (en/de/hr in translations.mjs, the others in translations-extra.mjs).
// OpenLab page: additionally the OpenLab form languages from openlab-languages.mjs.
const openlabPage = Boolean(document.getElementById('proposal'));
const siteLanguages = {
  en: 'English', de: 'Deutsch', hr: 'Hrvatski', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português',
  pl: 'Polski', nl: 'Nederlands', tr: 'Türkçe', sr: 'Srpski', bs: 'Bosanski', sl: 'Slovenščina', ru: 'Русский',
};
export const languages = { ...siteLanguages, ...(openlabPage ? openlabLanguageNames : {}) };
const rtl = new Set(['ar', 'fa', 'he', 'ur']);
const rootLanguage = value => String(value).toLowerCase().split('-')[0];
let saved;
try { saved = localStorage.getItem('tdf-language'); } catch { /* Storage is optional. */ }
// ?lang= from a product's support link has priority, then the saved choice, then the browser languages
const candidates = [new URLSearchParams(location.search).get('lang'), saved, ...navigator.languages].filter(Boolean).map(rootLanguage);
export let language = candidates.find(code => Object.hasOwn(languages, code)) || 'en';

export function t(key, vars = {}) {
  const values = copy[key] ?? (catalog[key] ? [key, ...catalog[key]] : [key]);
  const index = ['en', 'de', 'hr'].indexOf(language);
  const openlab = openlabPage ? openlabTranslations[language]?.[key] : undefined;
  const text = openlab ?? (index >= 0 ? values[index] ?? values[0] : extra[language]?.[key] ?? values[0]);
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

export function translate(code = language) {
  language = Object.hasOwn(languages, code) ? code : 'en';
  document.documentElement.lang = language;
  document.documentElement.dir = rtl.has(language) ? 'rtl' : 'ltr';
  for (const element of document.querySelectorAll('[data-t]')) {
    if (!element.hasAttribute('data-t-fallback') && element.textContent.trim()) {
      element.setAttribute('data-t-fallback', element.textContent.trim());
    }
    const key = element.dataset.t;
    const openlab = openlabPage ? openlabTranslations[language]?.[key] : undefined;
    const other = !['en', 'de', 'hr'].includes(language);
    element.textContent = openlab
      ?? (other
        ? extra[language]?.[key] ?? copy[key]?.[0] ?? element.dataset.tFallback ?? key
        : copy[key] || (language !== 'en' && catalog[key]) ? t(key) : element.dataset.tFallback ?? key);
  }
  for (const element of document.querySelectorAll('[data-placeholder]')) element.placeholder = t(element.dataset.placeholder);
  for (const element of document.querySelectorAll('[data-aria]')) element.setAttribute('aria-label', t(element.dataset.aria));
}

for (const select of document.querySelectorAll('[data-language]')) {
  for (const [code, name] of Object.entries(languages)) select.add(new Option(name, code));
  select.value = language;
  select.addEventListener('change', () => {
    try { localStorage.setItem('tdf-language', select.value); } catch { /* Current page still updates. */ }
    translate(select.value);
    document.dispatchEvent(new Event('tdf-language'));
  });
}
translate();
