export type Role = 'ADMIN' | 'USER';
export type FashionPreference = 'women' | 'men' | 'any';
export type Slot = 'top' | 'mid' | 'outer' | 'bottom' | 'onepiece' | 'shoes' | 'accessory';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  preferredStyles: string[];
  fashionPreference: FashionPreference | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser extends User {
  garmentCount: number;
  outfitCount: number;
}

export interface Session {
  accessToken: string;
  user: User;
}

export interface CategoryInfo {
  code: string;
  label: string;
  slot: Slot;
  warmth: number;
  formality: number;
  styles: string[];
  waterproof?: boolean;
}

export interface Catalog {
  categories: CategoryInfo[];
  styles: string[];
  seasons: string[];
  patterns: string[];
}

export interface Garment {
  id: string;
  name: string;
  category: string;
  colorHex: string;
  colorName: string;
  secondaryColorHex: string | null;
  palette: string[];
  pattern: string;
  styles: string[];
  seasons: string[];
  warmth: number;
  formality: number;
  waterproof: boolean;
  brand: string | null;
  notes: string | null;
  imageUrl: string | null;
  thumbUrl: string | null;
  /** Photo with the background removed (transparent), when available. */
  cutoutUrl: string | null;
  cutoutThumbUrl: string | null;
  favorite: boolean;
  /** A suggested garment from the catalogue (not in the user's wardrobe). */
  inspiration?: boolean;
  /** Search text for online shops, for suggested garments. */
  shopQuery?: string;
  timesWorn: number;
  lastWornAt: string | null;
  createdAt: string;
}

export type GarmentInput = Partial<
  Omit<
    Garment,
    | 'id'
    | 'colorName'
    | 'thumbUrl'
    | 'cutoutUrl'
    | 'cutoutThumbUrl'
    | 'timesWorn'
    | 'lastWornAt'
    | 'createdAt'
  >
> & { useCutout?: boolean };

export interface PhotoAnalysis {
  imageUrl: string;
  thumbUrl: string;
  cutoutUrl: string | null;
  cutoutThumbUrl: string | null;
  analysis: {
    primary: string;
    primaryName: string;
    secondary: string | null;
    palette: { hex: string; name: string; share: number }[];
  };
}

export interface Outfit {
  id: string;
  name: string;
  style: string | null;
  occasion: string | null;
  source: 'manual' | 'generated' | 'today';
  garments: Garment[];
  notes: string | null;
  score: number | null;
  reasons: string[];
  context: Record<string, unknown> | null;
  favorite: boolean;
  timesWorn: number;
  lastWornAt: string | null;
  createdAt: string;
}

export interface Suggestion {
  name: string;
  style: string | null;
  garments: Garment[];
  score: number;
  reasons: string[];
  breakdown: Record<string, number>;
}

export interface Weather {
  temperature: number;
  apparentTemperature: number;
  min: number;
  max: number;
  precipitation: number;
  precipitationProbability: number;
  windSpeed: number;
  humidity: number;
  weatherCode: number;
  description: string;
  icon: string;
  isDay: boolean;
  rainy: boolean;
  windy: boolean;
}

export interface Trend {
  id: string;
  name: string;
  description: string | null;
  nameEn?: string | null;
  descriptionEn?: string | null;
  season: string;
  colors: string[];
  styles: string[];
  categories: string[];
  active: boolean;
}

export interface RecommendationContext {
  date: string;
  season: string;
  seasonLabel: string;
  location: { name: string | null; latitude: number; longitude: number } | null;
  weather: Weather | null;
  weatherError: string | null;
  temperature: number | null;
  rainy: boolean;
  windy: boolean;
  trends: Trend[];
}

/** Where the garments of the suggestions come from. */
export type OutfitSource = 'wardrobe' | 'mixed' | 'inspiration';

export interface GenerateResult {
  context: RecommendationContext;
  source: OutfitSource;
  fashionPreference: FashionPreference | null;
  missing: string[];
  suggestions: Suggestion[];
}

export interface TodayResult extends RecommendationContext {
  tips: string[];
  missing: string[];
  source: OutfitSource;
  fashionPreference: FashionPreference | null;
  outfit: Suggestion | null;
  alternatives: Suggestion[];
}

export interface Place {
  name: string;
  region: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
}

export interface ActivityLog {
  id: string;
  userId: string | null;
  userLabel: string;
  action: string;
  details: string | null;
  createdAt: string;
}

export interface AdminStats {
  users: number;
  active: number;
  inactive: number;
  admins: number;
  newUsersLast30Days: number;
  activeLast30Days: number;
  garments: number;
  outfits: number;
  signups: { day: string; count: number }[];
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
