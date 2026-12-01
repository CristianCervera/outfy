import { colorName, contrastFor, isLight, shade } from './color';
import { lang } from './i18n/i18n';

describe('color helpers', () => {
  it('darkens and lightens', () => {
    expect(shade('#808080', 1)).toBe('#000000');
    expect(shade('#808080', -1)).toBe('#ffffff');
  });

  it('detects light colours', () => {
    expect(isLight('#ffffff')).toBe(true);
    expect(isLight('#1b2a4a')).toBe(false);
    expect(isLight(contrastFor('#ffffff'))).toBe(false);
  });

  it('names colours like the backend, in the current language', () => {
    lang.set('es');
    expect(colorName('#7b2134')).toBe('Burdeos');
    expect(colorName('#000000')).toBe('Negro');
    lang.set('en');
    expect(colorName('#7b2134')).toBe('Burgundy');
    expect(colorName('#1b2a4a')).toBe('Navy');
  });
});
