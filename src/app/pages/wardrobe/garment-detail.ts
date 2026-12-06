import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { colorName } from '../../core/color';
import { CatalogService, GarmentsApi, OutfitsApi } from '../../core/data.service';
import { t, TranslatePipe } from '../../core/i18n/i18n';
import {
  formalityLabel,
  patternLabel,
  seasonLabel,
  styleLabel,
  warmthLabel,
} from '../../core/labels';
import { Garment, Outfit } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { confirmAction } from '../../shared/confirm';
import { GarmentArt } from '../../shared/garment-art';
import { Icon } from '../../shared/icon';
import { OutfitBoard } from '../../shared/outfit-board';

type View = 'cutout' | 'photo' | 'art';

/** A garment's page: big product shot, details, usage and the outfits it is part of. */
@Component({
  selector: 'app-garment-detail',
  imports: [DatePipe, RouterLink, GarmentArt, Icon, OutfitBoard, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './garment-detail.html',
  styleUrl: './garment-detail.scss',
})
export class GarmentDetailPage {
  private readonly api = inject(GarmentsApi);
  private readonly outfitsApi = inject(OutfitsApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly catalog = inject(CatalogService);

  readonly id = input.required<string>();

  protected readonly garment = signal<Garment | null>(null);
  protected readonly outfits = signal<Outfit[]>([]);
  protected readonly view = signal<View>('cutout');

  protected readonly colorName = colorName;
  protected readonly styleLabel = styleLabel;
  protected readonly seasonLabel = seasonLabel;
  protected readonly patternLabel = patternLabel;
  protected readonly warmthLabel = warmthLabel;
  protected readonly formalityLabel = formalityLabel;

  /** The views this garment actually has. */
  protected readonly views = computed<View[]>(() => {
    const g = this.garment();
    if (!g) return [];
    return [
      ...(g.cutoutUrl ? (['cutout'] as const) : []),
      ...(g.imageUrl ? (['photo'] as const) : []),
      'art',
    ];
  });
  protected readonly shown = computed<View>(() =>
    this.views().includes(this.view()) ? this.view() : (this.views()[0] ?? 'art'),
  );
  protected readonly category = computed(() => {
    const g = this.garment();
    return g ? (this.catalog.category(g.category)?.label ?? g.category) : '';
  });

  constructor() {
    effect(() => {
      const id = this.id();
      void this.load(id);
    });
  }

  private async load(id: string) {
    try {
      const [g, outfits] = await Promise.all([
        this.api.get(id),
        this.outfitsApi.list().catch(() => [] as Outfit[]),
      ]);
      this.garment.set(g);
      this.outfits.set(outfits.filter((o) => o.garments.some((x) => x.id === id)));
    } catch (e) {
      this.toast.error(errorMessage(e, t('garment.notFound')));
      void this.router.navigateByUrl('/armario');
    }
  }

  async toggleFavorite() {
    const g = this.garment();
    if (!g) return;
    try {
      this.garment.set(await this.api.update(g.id, { favorite: !g.favorite }));
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  async remove() {
    const g = this.garment();
    if (!g || !confirmAction(t('garmentForm.confirmDelete'))) return;
    try {
      await this.api.remove(g.id);
      this.toast.success(t('garmentForm.deleted'));
      await this.router.navigateByUrl('/armario');
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  meter(value: number, max: number) {
    return `${Math.round((value / max) * 100)}%`;
  }
}
