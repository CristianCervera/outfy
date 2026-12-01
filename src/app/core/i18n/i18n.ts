import { Pipe, PipeTransform, signal } from '@angular/core';
import { en } from './en';
import { es, type Dictionary } from './es';

export type Lang = 'es' | 'en';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
];

const STORAGE_KEY = 'outfy.lang';
const DICTIONARIES: Record<Lang, Dictionary> = { es, en };

function detect(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    /* storage unavailable */
  }
  const preferred =
    typeof navigator !== 'undefined' ? (navigator.languages ?? [navigator.language]) : [];
  for (const l of preferred) {
    if (l?.toLowerCase().startsWith('es')) return 'es';
    if (l?.toLowerCase().startsWith('en')) return 'en';
  }
  return 'es';
}

/** Current language. Changing it reloads the app (see setLang). */
export const lang = signal<Lang>(detect());

/** Locale for Angular's date pipe and Intl APIs. */
export const locale = () => (lang() === 'es' ? 'es' : 'en');

/** Dot-separated keys of the dictionary, e.g. `today.title`. */
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];
export type TKey = Leaves<Dictionary>;

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in node)
      node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof node === 'string' ? node : undefined;
}

/**
 * Translates a key for the current language, filling `{name}` placeholders.
 * Accepts runtime keys (e.g. `styles.${code}`); unknown keys fall back to
 * Spanish and then to the key itself, so a gap never breaks the screen.
 */
export function t(key: TKey | (string & {}), params?: Record<string, unknown>): string {
  const text = lookup(DICTIONARIES[lang()], key) ?? lookup(es, key) ?? key;
  return params
    ? text.replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m))
    : text;
}

/** Saves the language and reloads, so every screen and API response switches at once. */
export function setLang(next: Lang) {
  if (next === lang()) return;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* the choice lasts until the tab closes */
  }
  lang.set(next);
  location.reload();
}

export function applyDocumentLang() {
  document.documentElement.lang = lang();
}

/** `{{ 'today.title' | t }}` or `{{ 'garments.count' | t: { n: 3 } }}`. */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  transform(key: TKey | (string & {}), params?: Record<string, unknown>): string {
    return t(key, params);
  }
}
