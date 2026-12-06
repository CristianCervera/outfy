import { TestBed } from '@angular/core/testing';
import { GarmentArt } from './garment-art';
import { MATERIALS, SHAPES } from './garment-shapes';

describe('GarmentArt', () => {
  it('draws the garment in its colour', async () => {
    const fixture = TestBed.createComponent(GarmentArt);
    fixture.componentRef.setInput('category', 'sweater');
    fixture.componentRef.setInput('color', '#7b2134');
    await fixture.whenStable();
    const fabric = (fixture.nativeElement as HTMLElement).querySelector('g[filter] path');
    expect(fabric?.getAttribute('fill')).toBe('#7b2134');
  });

  it('uses a pattern fill for striped garments', async () => {
    const fixture = TestBed.createComponent(GarmentArt);
    fixture.componentRef.setInput('category', 'shirt');
    fixture.componentRef.setInput('pattern', 'striped');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('pattern')).not.toBeNull();
    expect(el.querySelector('g[filter] path')?.getAttribute('fill')).toMatch(/^url\(#gp-/);
  });

  it('gives every category a material, so the fabric texture applies', () => {
    for (const code of Object.keys(SHAPES)) expect(MATERIALS[code], code).toBeDefined();
  });

  it('has a drawing for every category in the catalog', () => {
    const codes = [
      'tshirt',
      'tank-top',
      'shirt',
      'blouse',
      'polo',
      'sweater',
      'hoodie',
      'cardigan',
      'jacket',
      'denim-jacket',
      'leather-jacket',
      'blazer',
      'coat',
      'puffer',
      'raincoat',
      'jeans',
      'trousers',
      'chinos',
      'joggers',
      'shorts',
      'skirt',
      'leggings',
      'dress',
      'jumpsuit',
      'suit',
      'sneakers',
      'shoes',
      'loafers',
      'boots',
      'heels',
      'sandals',
      'cap',
      'beanie',
      'scarf',
      'bag',
      'belt',
      'tie',
    ];
    for (const c of codes) expect(SHAPES[c], c).toBeDefined();
  });
});
