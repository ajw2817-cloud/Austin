import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useState, type ReactNode, type ReactElement } from 'react';
import { SPANISH_FINISH } from '@/data/spanishFinish';
import { SPANISH_BOOKING } from '@/data/spanishBooking';
import { SPANISH_UI } from '@/data/spanishUi';
import { SPANISH_CATALOG } from '@/data/spanishCatalog';

export type Language = 'en' | 'es';
const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({ language: 'en', setLanguage: () => {} });
const dictionary: Record<string, string> = { ...SPANISH_CATALOG, ...SPANISH_UI, ...SPANISH_BOOKING, ...SPANISH_FINISH, Emerald: 'Emerald', Champagne: 'Champagne', 'Black Label': 'Black Label' };
const lowercaseDictionary = Object.fromEntries(Object.entries(dictionary).map(([key, value]) => [key.toLowerCase(), value]));

export function translateText(text: string, language: Language): string {
  const key = text.trim().replace(/\s+/g, ' ');
  if (language === 'en') return dictionary[key] && key.includes(' / ') && /[áéíóúñ]|Revisar|Empezar/.test(key.split(' / ')[1]) ? key.split(' / ')[0] : text;
  const translated = dictionary[key] ?? lowercaseDictionary[key.toLowerCase()];
  if (translated) return text.replace(text.trim(), translated);
  if (key.includes(' · ')) return text.split(' · ').map(part => translateText(part, language)).join(' · ');
  const step = key.match(/^Step (\d+)(?: of (\d+))?(?:: (.+))?$/);
  if (step) return `Paso ${step[1]}${step[2] ? ` de ${step[2]}` : ''}${step[3] ? `: ${translateText(step[3], language)}` : ''}`;
  const options = key.match(/^(.+) options$/);
  if (options) return `Opciones de ${translateText(options[1], language)}`;
  const illustration = key.match(/^Illustrative (light|moderate|heavy) interior soil, not a customer result$/);
  if (illustration) return `Ejemplo ilustrativo de suciedad interior ${translateText(illustration[1], language).toLowerCase()}, no es un resultado de cliente`;
  const question = key.match(/^Question (\d+) of (\d+)$/);
  if (question) return `Pregunta ${question[1]} de ${question[2]}`;
  const rate = key.match(/^(\$[\d,.]+)\/visit before tax(.*)$/);
  if (rate) return `${rate[1]}/visita antes de impuestos${translateText(rate[2], language)}`;
  const from = key.match(/^From (\$[\d,.]+) before tax$/);
  if (from) return `Desde ${from[1]} antes de impuestos`;
  const average = key.match(/^([\d.]+) average from (\d+) reviews?$/);
  if (average) return `${average[1]} de promedio en ${average[2]} ${average[2] === '1' ? 'reseña' : 'reseñas'}`;
  const stars = key.match(/^(\d+) out of 5 stars$/);
  if (stars) return `${stars[1]} de 5 estrellas`;
  const review = key.match(/^Show review (\d+)$/);
  if (review) return `Mostrar reseña ${review[1]}`;
  const tier = key.match(/^Tier (\d+)$/);
  if (tier) return `Nivel ${tier[1]}`;
  const vehicleLabel = key.match(/^(.+), (.+ rate)$/);
  if (vehicleLabel) return `${translateText(vehicleLabel[1], language)}, ${translateText(vehicleLabel[2], language)}`;
  const sizeRate = key.match(/^(.+) (?:rate|tarifa)$/);
  if (sizeRate && (dictionary[sizeRate[1]] ?? lowercaseDictionary[sizeRate[1].toLowerCase()])) return `Tarifa para ${translateText(sizeRate[1], language)}`;
  return text;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem('twofold-language') === 'es' ? 'es' : 'en'; } catch { return 'en'; }
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('twofold-language', language); } catch { /* Language remains available for this visit when storage is blocked. */ }
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);

function translateTree(node: ReactNode, language: Language): ReactNode {
  if (typeof node === 'string') return translateText(node, language);
  if (Array.isArray(node)) return Children.map(node, child => translateTree(child, language));
  if (!isValidElement(node)) return node;
  const element = node as ReactElement<Record<string, unknown>>;
  if (element.props.translate === 'no') return node;
  const props: Record<string, unknown> = {};
  for (const name of ['aria-label', 'alt', 'title', 'placeholder', 'label', 'hint', 'error', 'text', 'intro', 'eyebrow', 'sub']) {
    if (typeof element.props[name] === 'string') props[name] = translateText(element.props[name] as string, language);
  }
  if ('children' in element.props) props.children = translateTree(element.props.children as ReactNode, language);
  return cloneElement(element, props);
}

export function Translate({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  return <>{translateTree(children, language)}</>;
}
