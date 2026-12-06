import { lang } from './i18n/i18n';

export interface ShopLink {
  shop: string;
  url: string;
}

/**
 * Searches for a suggested garment in online shops, in the shop's local store
 * for the app language. Plain search links: no affiliation and no tracking.
 */
export function shopLinks(query: string): ShopLink[] {
  const q = encodeURIComponent(query);
  const en = lang() === 'en';
  return [
    {
      shop: 'Zalando',
      url: en
        ? `https://www.zalando.co.uk/catalogue/?q=${q}`
        : `https://www.zalando.es/catalogo/?q=${q}`,
    },
    {
      shop: 'Amazon',
      url: en ? `https://www.amazon.co.uk/s?k=${q}` : `https://www.amazon.es/s?k=${q}`,
    },
    {
      shop: 'Google Shopping',
      url: `https://www.google.com/search?tbm=shop&hl=${en ? 'en' : 'es'}&q=${q}`,
    },
  ];
}
