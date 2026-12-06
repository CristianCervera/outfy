import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API } from './api';
import {
  ActivityLog,
  AdminStats,
  AdminUser,
  Catalog,
  CategoryInfo,
  Garment,
  GarmentInput,
  GenerateResult,
  Outfit,
  Page,
  PhotoAnalysis,
  Place,
  Suggestion,
  TodayResult,
  Trend,
} from './models';

function params(obj: Record<string, unknown>) {
  let p = new HttpParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
  }
  return p;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  readonly catalog = signal<Catalog | null>(null);
  private loading?: Promise<Catalog>;

  load(): Promise<Catalog> {
    this.loading ??= firstValueFrom(this.http.get<Catalog>(`${API}/garments/catalog`)).then((c) => {
      this.catalog.set(c);
      return c;
    });
    return this.loading;
  }

  category(code: string): CategoryInfo | undefined {
    return this.catalog()?.categories.find((c) => c.code === code);
  }
}

@Injectable({ providedIn: 'root' })
export class GarmentsApi {
  private readonly http = inject(HttpClient);
  /** Adds a suggested catalogue garment to the wardrobe. */
  fromInspiration(id: string) {
    return firstValueFrom(this.http.post<Garment>(`${API}/garments/from-inspiration`, { id }));
  }
  list(filters: Record<string, unknown> = {}) {
    return firstValueFrom(this.http.get<Garment[]>(`${API}/garments`, { params: params(filters) }));
  }
  get(id: string) {
    return firstValueFrom(this.http.get<Garment>(`${API}/garments/${id}`));
  }
  create(input: GarmentInput) {
    return firstValueFrom(this.http.post<Garment>(`${API}/garments`, input));
  }
  update(id: string, input: GarmentInput) {
    return firstValueFrom(this.http.patch<Garment>(`${API}/garments/${id}`, input));
  }
  remove(id: string) {
    return firstValueFrom(this.http.delete<void>(`${API}/garments/${id}`));
  }
  uploadPhoto(file: Blob) {
    const form = new FormData();
    form.append('image', file, 'photo.jpg');
    return firstValueFrom(this.http.post<PhotoAnalysis>(`${API}/garments/photo`, form));
  }
}

export interface GenerateOptions {
  style?: string;
  count?: number;
  temperature?: number;
  rainy?: boolean;
  useWeather?: boolean;
  latitude?: number;
  longitude?: number;
  includeIds?: string[];
  excludeIds?: string[];
}

export interface OutfitInput {
  name: string;
  garmentIds: string[];
  style?: string | null;
  occasion?: string | null;
  notes?: string | null;
  source?: 'manual' | 'generated' | 'today';
  context?: Record<string, unknown> | null;
  favorite?: boolean;
  wearNow?: boolean;
}

@Injectable({ providedIn: 'root' })
export class OutfitsApi {
  private readonly http = inject(HttpClient);
  list() {
    return firstValueFrom(this.http.get<Outfit[]>(`${API}/outfits`));
  }
  get(id: string) {
    return firstValueFrom(this.http.get<Outfit>(`${API}/outfits/${id}`));
  }
  create(input: OutfitInput) {
    return firstValueFrom(this.http.post<Outfit>(`${API}/outfits`, input));
  }
  update(id: string, input: Partial<OutfitInput>) {
    return firstValueFrom(this.http.patch<Outfit>(`${API}/outfits/${id}`, input));
  }
  remove(id: string) {
    return firstValueFrom(this.http.delete<void>(`${API}/outfits/${id}`));
  }
  wear(id: string) {
    return firstValueFrom(this.http.post<Outfit>(`${API}/outfits/${id}/wear`, {}));
  }
  generate(options: GenerateOptions) {
    return firstValueFrom(this.http.post<GenerateResult>(`${API}/outfits/generate`, options));
  }
  evaluate(garmentIds: string[], style?: string | null) {
    return firstValueFrom(
      this.http.post<Suggestion>(`${API}/outfits/evaluate`, {
        garmentIds,
        ...(style && { style }),
      }),
    );
  }
  today(q: { lat?: number; lon?: number; temperature?: number; style?: string }) {
    return firstValueFrom(this.http.get<TodayResult>(`${API}/today`, { params: params(q) }));
  }
  places(q: string) {
    return firstValueFrom(
      this.http.get<Place[]>(`${API}/weather/places`, { params: params({ q }) }),
    );
  }
  trends() {
    return firstValueFrom(this.http.get<Trend[]>(`${API}/trends`));
  }
}

@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);
  stats() {
    return firstValueFrom(this.http.get<AdminStats>(`${API}/admin/stats`));
  }
  users(q: { search?: string; role?: string; status?: string; page?: number; pageSize?: number }) {
    return firstValueFrom(
      this.http.get<Page<AdminUser>>(`${API}/admin/users`, { params: params(q) }),
    );
  }
  createUser(input: {
    name: string;
    email: string;
    password: string;
    role: string;
    active: boolean;
  }) {
    return firstValueFrom(this.http.post<AdminUser>(`${API}/admin/users`, input));
  }
  updateUser(
    id: string,
    input: Partial<{
      name: string;
      email: string;
      password: string;
      role: string;
      active: boolean;
    }>,
  ) {
    return firstValueFrom(this.http.patch<AdminUser>(`${API}/admin/users/${id}`, input));
  }
  deleteUser(id: string) {
    return firstValueFrom(this.http.delete<void>(`${API}/admin/users/${id}`));
  }
  activity(q: { userId?: string; action?: string; limit?: number; before?: string }) {
    return firstValueFrom(
      this.http.get<ActivityLog[]>(`${API}/admin/activity`, { params: params(q) }),
    );
  }
  trends() {
    return firstValueFrom(this.http.get<Trend[]>(`${API}/admin/trends`));
  }
  createTrend(t: Omit<Trend, 'id'>) {
    return firstValueFrom(this.http.post<Trend>(`${API}/admin/trends`, t));
  }
  updateTrend(id: string, t: Partial<Trend>) {
    return firstValueFrom(this.http.patch<Trend>(`${API}/admin/trends/${id}`, t));
  }
  deleteTrend(id: string) {
    return firstValueFrom(this.http.delete<void>(`${API}/admin/trends/${id}`));
  }
}
