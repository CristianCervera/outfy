import { en } from './en';
import { es } from './es';
import { lang, t } from './i18n';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'string' ? [prefix + k] : keys(v as object, `${prefix}${k}.`),
  );
}

describe('i18n', () => {
  it('has the same keys in Spanish and English', () => {
    expect(keys(en).sort()).toEqual(keys(es).sort());
  });

  it('has no empty texts', () => {
    for (const dict of [es, en]) {
      for (const key of keys(dict)) {
        const value = key
          .split('.')
          .reduce<unknown>((n, p) => (n as Record<string, unknown>)[p], dict);
        expect(value, key).not.toBe('');
      }
    }
  });

  it('translates and fills placeholders', () => {
    lang.set('en');
    expect(t('wardrobe.count', { n: 3 })).toBe('3 garments');
    lang.set('es');
    expect(t('wardrobe.count', { n: 3 })).toBe('3 prendas registradas');
  });

  it('falls back to the key for unknown keys', () => {
    expect(t('does.not.exist')).toBe('does.not.exist');
  });
});
