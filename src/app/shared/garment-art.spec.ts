import { TestBed } from '@angular/core/testing';
import { GarmentArt } from './garment-art';
import { SHAPES } from './garment-shapes';

describe('GarmentArt', () => {
  it('draws the garment in its colour', async () => {
    const fixture = TestBed.createComponent(GarmentArt);
    fixture.componentRef.setInput('category', 'sweater');
    fixture.componentRef.setInput('color', '#7b2134');
    await fixture.whenStable();
    const path = (fixture.nativeElement as HTMLElement).querySelector('path');
    expect(path?.getAttribute('fill')).toBe('#7b2134');
  });

  it('uses a pattern fill for striped garments', async () => {
    const fixture = TestBed.createComponent(GarmentArt);
    fixture.componentRef.setInput('category', 'shirt');
    fixture.componentRef.setInput('pattern', 'striped');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('pattern')).not.toBeNull();
    expect(el.querySelector('path')?.getAttribute('fill')).toMatch(/^url\(#gp-/);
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
