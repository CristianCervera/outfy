import { SHAPES } from '../shared/garment-shapes';
import { BODIES, mannequin, wornShape } from './figure';

describe('fashion figure', () => {
  for (const kind of ['female', 'male'] as const) {
    it(`dresses the ${kind} model in every garment type`, () => {
      const body = BODIES[kind];
      for (const category of Object.keys(SHAPES)) {
        const worn = wornShape(body, category);
        expect(worn, category).not.toBeNull();
        expect(worn!.shape.body.length, category).toBeGreaterThan(0);
        for (const d of [...worn!.shape.body, ...(worn!.shape.trim ?? [])]) {
          expect(d, category).toMatch(/^M[\d.-]+ [\d.-]+((( C[\d. -]+)+Z)|( L[\d.-]+ [\d.-]+)+)$/);
          expect(d, category).not.toContain('NaN');
        }
      }
    });

    it(`draws the ${kind} mannequin`, () => {
      const m = mannequin(BODIES[kind]);
      expect(m.shapes.length).toBe(7); // 2 arms, 2 legs, torso, neck, head
      expect(m.shapes.join('')).not.toContain('NaN');
    });
  }

  it('stacks clothes in dressing order', () => {
    const body = BODIES.female;
    const layer = (c: string) => wornShape(body, c)!.layer;
    expect(layer('boots')).toBeLessThan(layer('jeans'));
    expect(layer('jeans')).toBeLessThan(layer('tshirt'));
    expect(layer('tshirt')).toBeLessThan(layer('sweater'));
    expect(layer('sweater')).toBeLessThan(layer('coat'));
    expect(layer('coat')).toBeLessThan(layer('scarf'));
  });

  it('gives the men’s model broader shoulders', () => {
    const shoulders = (k: 'female' | 'male') => Math.max(...BODIES[k].torso.map((t) => t.hw));
    expect(shoulders('male')).toBeGreaterThan(shoulders('female'));
  });
});
