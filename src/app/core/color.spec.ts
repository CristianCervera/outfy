import { colorName, contrastFor, isLight, shade } from './color';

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

  it('names colours like the backend', () => {
    expect(colorName('#7b2134')).toBe('Burdeos');
    expect(colorName('#000000')).toBe('Negro');
  });
});
