import { t } from './i18n/i18n';

// Labels for codes used across the app, in the current language.
export const styleLabel = (code: string) => t(`labels.styles.${code}`);
export const styleDescription = (code: string) => t(`labels.styleDesc.${code}`);
export const seasonLabel = (code: string) => t(`labels.seasons.${code}`);
export const patternLabel = (code: string) => t(`labels.patterns.${code}`);
export const slotLabel = (code: string) => t(`labels.slots.${code}`);
export const actionLabel = (code: string) => t(`labels.actions.${code}`);
export const warmthLabel = (n: number) => t(`labels.warmth.${n}`);
export const formalityLabel = (n: number) => t(`labels.formality.${n}`);

export const SLOTS = ['top', 'mid', 'outer', 'bottom', 'onepiece', 'shoes', 'accessory'] as const;
export const ACTIONS = [
  'REGISTER',
  'LOGIN',
  'PROFILE_UPDATED',
  'GARMENT_CREATED',
  'GARMENT_UPDATED',
  'GARMENT_DELETED',
  'OUTFIT_CREATED',
  'OUTFIT_DELETED',
  'OUTFIT_WORN',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_DELETED',
  'TREND_CHANGED',
] as const;
