import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { CatalogService, GarmentsApi, OutfitsApi } from '../../core/data.service';
import { styleDescription, styleLabel } from '../../core/labels';
import { t, TranslatePipe } from '../../core/i18n/i18n';
import { Garment, GenerateResult, Suggestion } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { GarmentArt } from '../../shared/garment-art';
import { GarmentVisual } from '../../shared/garment-visual';
import { Icon } from '../../shared/icon';
import { OutfitBoard } from '../../shared/outfit-board';
import { ScoreBadge } from '../../shared/score-badge';
import { InspirationNote } from '../../shared/inspiration-note';
import { ShopLinks } from '../../shared/shop-links';

const STYLE_ICONS: Record<string, [string, string]> = {
  casual: ['tshirt', '#9cc3e6'],
  elegant: ['dress', '#1b2a4a'],
  formal: ['suit', '#2b2b2b'],
  business: ['blazer', '#8c8c8c'],
  sporty: ['hoodie', '#2e8b57'],
  streetwear: ['cap', '#ef7d1a'],
  party: ['heels', '#d0217a'],
  boho: ['skirt', '#cf9f2a'],
  minimalist: ['sweater', '#efe6d2'],
};

type WeatherMode = 'auto' | 'manual' | 'none';

@Component({
  selector: 'app-generator',
  imports: [
    DecimalPipe,
    FormsModule,
    RouterLink,
    Icon,
    OutfitBoard,
    ScoreBadge,
    GarmentVisual,
    GarmentArt,
    TranslatePipe,
    InspirationNote,
    ShopLinks,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './generator.html',
  styleUrl: './generator.scss',
})
export class GeneratorPage {
  private readonly api = inject(OutfitsApi);
  private readonly garmentsApi = inject(GarmentsApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);
  protected readonly catalog = inject(CatalogService);
  protected readonly styleLabel = styleLabel;
  protected readonly styleDescription = styleDescription;
  protected readonly styleIcons = STYLE_ICONS;

  /** Query param ?include=<garmentId> to build outfits around a garment. */
  readonly include = input<string>();

  protected readonly style = signal<string | null>(null);
  protected readonly weatherMode = signal<WeatherMode>('auto');
  protected readonly temperature = signal(18);
  protected readonly rainy = signal(false);
  protected readonly includeIds = signal<string[]>([]);
  protected readonly wardrobe = signal<Garment[]>([]);
  protected readonly showPicker = signal(false);

  protected readonly result = signal<GenerateResult | null>(null);
  protected readonly loading = signal(false);
  protected readonly savedIdx = signal<Set<number>>(new Set());

  protected readonly included = computed(() =>
    this.wardrobe().filter((g) => this.includeIds().includes(g.id)),
  );
  protected readonly hasLocation = computed(() => this.auth.user()?.latitude != null);

  constructor() {
    void this.garmentsApi
      .list()
      .then((w) => this.wardrobe.set(w))
      .catch(() => null);
    effect(() => {
      const id = this.include();
      if (id) this.includeIds.set([id]);
    });
  }

  /** Garments of a suggestion that come from shops, not from the wardrobe. */
  suggestedIn(s: Suggestion) {
    return s.garments.filter((g) => g.inspiration);
  }

  toggleInclude(id: string) {
    this.includeIds.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-4),
    );
  }

  async generate() {
    this.loading.set(true);
    this.savedIdx.set(new Set());
    try {
      const mode = this.weatherMode();
      this.result.set(
        await this.api.generate({
          style: this.style() ?? undefined,
          count: 4,
          useWeather: mode === 'auto',
          ...(mode === 'manual' && { temperature: this.temperature(), rainy: this.rainy() }),
          includeIds: this.includeIds().length ? this.includeIds() : undefined,
        }),
      );
      setTimeout(
        () => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }),
        50,
      );
    } catch (e) {
      this.toast.error(errorMessage(e, t('generator.failed')));
    } finally {
      this.loading.set(false);
    }
  }

  async save(s: Suggestion, index: number) {
    try {
      const ctx = this.result()?.context;
      await this.api.create({
        name: s.name,
        garmentIds: s.garments.map((g) => g.id),
        style: s.style,
        source: 'generated',
        context: ctx
          ? { temperature: ctx.temperature, season: ctx.season, rainy: ctx.rainy }
          : null,
      });
      this.savedIdx.update((set) => new Set(set).add(index));
      this.toast.success(t('generator.savedToast'));
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
