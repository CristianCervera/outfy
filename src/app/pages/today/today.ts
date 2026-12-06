import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { CatalogService, OutfitsApi } from '../../core/data.service';
import { styleLabel } from '../../core/labels';
import { locale, t, TranslatePipe } from '../../core/i18n/i18n';
import { Suggestion, TodayResult } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';
import { OutfitBoard } from '../../shared/outfit-board';
import { OutfitModel } from '../../shared/outfit-model';
import { ScoreBadge } from '../../shared/score-badge';
import { InspirationNote } from '../../shared/inspiration-note';
import { ShopLinks } from '../../shared/shop-links';

@Component({
  selector: 'app-today',
  imports: [
    DatePipe,
    DecimalPipe,
    FormsModule,
    RouterLink,
    Icon,
    OutfitBoard,
    ScoreBadge,
    TranslatePipe,
    InspirationNote,
    ShopLinks,
    OutfitModel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './today.html',
  styleUrl: './today.scss',
})
export class TodayPage {
  private readonly api = inject(OutfitsApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);
  protected readonly catalog = inject(CatalogService);
  protected readonly styleLabel = styleLabel;
  protected readonly firstName = () => this.auth.user()?.name?.split(' ')[0] ?? '';

  protected readonly data = signal<TodayResult | null>(null);
  protected readonly loading = signal(true);
  protected readonly style = signal<string | null>(null);
  protected readonly manualTemp = signal<number | null>(null);
  protected readonly coords = signal<{ lat: number; lon: number } | null>(null);
  protected readonly locating = signal(false);
  protected readonly view = signal<'model' | 'photo'>('model');
  protected readonly current = signal<Suggestion | null>(null);
  protected readonly saving = signal(false);
  protected readonly worn = signal(false);

  /** The outfit shown includes garments the user doesn't own yet. */
  protected readonly hasSuggested = computed(
    () => !!this.current()?.garments.some((g) => g.inspiration),
  );
  protected readonly options = computed(() => {
    const d = this.data();
    return d?.outfit ? [d.outfit, ...d.alternatives] : [];
  });
  protected readonly weatherIcon = computed(() => this.data()?.weather?.icon ?? 'thermometer');
  protected readonly hasLocation = computed(
    () => !!this.coords() || this.auth.user()?.latitude != null,
  );

  constructor() {
    void this.load();
  }

  async load() {
    this.loading.set(true);
    this.worn.set(false);
    try {
      const c = this.coords();
      const result = await this.api.today({
        lat: c?.lat,
        lon: c?.lon,
        temperature: this.manualTemp() ?? undefined,
        style: this.style() ?? undefined,
      });
      this.data.set(result);
      this.current.set(result.outfit);
    } catch (e) {
      this.toast.error(errorMessage(e, t('today.loadFailed')));
    } finally {
      this.loading.set(false);
    }
  }

  setStyle(style: string | null) {
    this.style.set(style);
    void this.load();
  }

  useMyLocation() {
    if (!('geolocation' in navigator)) {
      this.toast.error(t('today.noGeolocation'));
      return;
    }
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Math.round(pos.coords.latitude * 1000) / 1000;
        const lon = Math.round(pos.coords.longitude * 1000) / 1000;
        this.coords.set({ lat, lon });
        this.manualTemp.set(null);
        this.locating.set(false);
        try {
          await this.auth.updateProfile({
            latitude: lat,
            longitude: lon,
            city: t('today.myLocation'),
          });
        } catch {
          /* using it for this session is enough */
        }
        void this.load();
      },
      () => {
        this.locating.set(false);
        this.toast.error(t('today.geoFailed'));
      },
      { timeout: 10000, maximumAge: 30 * 60 * 1000 },
    );
  }

  applyManualTemp(value: number | null) {
    this.manualTemp.set(value);
    void this.load();
  }

  async wear() {
    const outfit = this.current();
    if (!outfit) return;
    this.saving.set(true);
    try {
      const d = this.data();
      await this.api.create({
        name: t('today.outfitOf', {
          date: new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long' }),
        }),
        garmentIds: outfit.garments.map((g) => g.id),
        style: outfit.style,
        source: 'today',
        wearNow: true,
        context: {
          temperature: d?.temperature,
          season: d?.season,
          weather: d?.weather?.description ?? null,
        },
      });
      this.worn.set(true);
      this.toast.success(t('today.worn'));
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }

  categoryLabel(code: string) {
    return this.catalog.category(code)?.label ?? code;
  }
}
