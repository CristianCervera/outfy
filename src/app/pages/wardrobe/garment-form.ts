import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { colorName, pickPixel } from '../../core/color';
import { CatalogService, GarmentsApi } from '../../core/data.service';
import { prepareImage } from '../../core/image';
import {
  formalityLabel,
  patternLabel,
  seasonLabel,
  SLOTS,
  slotLabel,
  styleLabel,
  warmthLabel,
} from '../../core/labels';
import { t, TranslatePipe } from '../../core/i18n/i18n';
import { CategoryInfo, GarmentInput, PhotoAnalysis } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { confirmAction } from '../../shared/confirm';
import { GarmentArt } from '../../shared/garment-art';
import { Icon } from '../../shared/icon';

function defaultSeasons(warmth: number): string[] {
  if (warmth <= 0) return ['spring', 'summer'];
  if (warmth === 1) return ['spring', 'summer', 'autumn'];
  if (warmth === 2) return ['spring', 'summer', 'autumn', 'winter'];
  if (warmth === 3) return ['spring', 'autumn', 'winter'];
  return ['autumn', 'winter'];
}

@Component({
  selector: 'app-garment-form',
  imports: [FormsModule, RouterLink, GarmentArt, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './garment-form.html',
  styleUrl: './garment-form.scss',
})
export class GarmentFormPage {
  private readonly api = inject(GarmentsApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly catalog = inject(CatalogService);

  /** Route param (edit mode). */
  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly styleLabel = styleLabel;
  protected readonly seasonLabel = seasonLabel;
  protected readonly patternLabel = patternLabel;
  protected readonly warmthLabel = warmthLabel;
  protected readonly formalityLabel = formalityLabel;

  // Photo
  protected readonly photoUrl = signal<string | null>(null);
  protected readonly uploading = signal(false);
  protected readonly analysis = signal<PhotoAnalysis['analysis'] | null>(null);
  protected readonly skippedPhoto = signal(false);
  protected readonly pickTarget = signal<'primary' | 'secondary' | null>(null);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  // Garment fields
  protected readonly name = signal('');
  protected readonly nameEdited = signal(false);
  protected readonly category = signal('tshirt');
  protected readonly colorHex = signal('#8c8c8c');
  protected readonly secondaryColorHex = signal<string | null>(null);
  protected readonly palette = signal<string[]>([]);
  protected readonly pattern = signal('solid');
  protected readonly styles = signal<string[]>([]);
  protected readonly seasons = signal<string[]>([]);
  protected readonly warmth = signal(1);
  protected readonly formality = signal(1);
  protected readonly waterproof = signal(false);
  protected readonly brand = signal('');
  protected readonly notes = signal('');
  protected readonly favorite = signal(false);
  protected readonly imageUrl = signal<string | null>(null);
  /** Cut-out of the photo (background removed), when the server could make one. */
  protected readonly cutoutUrl = signal<string | null>(null);
  protected readonly useCutout = signal(true);
  protected readonly showCutout = computed(() => !!this.cutoutUrl() && this.useCutout());

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);

  protected readonly showForm = computed(
    () => this.isEdit() || !!this.imageUrl() || this.skippedPhoto() || this.uploading(),
  );
  protected readonly categoryInfo = computed(() => this.catalog.category(this.category()));
  protected readonly currentColorName = computed(() => colorName(this.colorHex()));
  protected readonly suggestedName = computed(() => {
    const name = t('garmentForm.autoName', {
      category: (
        this.categoryInfo()?.label.split(' /')[0] ?? t('garmentForm.defaultCategory')
      ).toLowerCase(),
      color: this.currentColorName().toLowerCase(),
    });
    return name.charAt(0).toUpperCase() + name.slice(1);
  });
  protected readonly groups = computed(() => {
    const cats = this.catalog.catalog()?.categories ?? [];
    return SLOTS.map((slot) => ({
      slot,
      label: slotLabel(slot),
      items: cats.filter((c) => c.slot === slot),
    })).filter((g) => g.items.length);
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (id) void this.load(id);
    });
    // Keep the auto-generated name in sync until the user types their own.
    effect(() => {
      const suggestion = this.suggestedName();
      if (!this.nameEdited() && !this.isEdit()) this.name.set(suggestion);
    });
    // Draw the photo into the canvas used by the colour picker.
    effect(() => {
      const url = this.photoUrl();
      const canvas = this.canvas()?.nativeElement;
      if (!url || !canvas) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = url;
    });
    if (!this.isEdit()) this.applyCategory(this.catalog.category('tshirt'));
  }

  private async load(id: string) {
    this.loading.set(true);
    try {
      const g = await this.api.get(id);
      this.name.set(g.name);
      this.nameEdited.set(true);
      this.category.set(g.category);
      this.colorHex.set(g.colorHex);
      this.secondaryColorHex.set(g.secondaryColorHex);
      this.palette.set(g.palette);
      this.pattern.set(g.pattern);
      this.styles.set(g.styles);
      this.seasons.set(g.seasons);
      this.warmth.set(g.warmth);
      this.formality.set(g.formality);
      this.waterproof.set(g.waterproof);
      this.brand.set(g.brand ?? '');
      this.notes.set(g.notes ?? '');
      this.favorite.set(g.favorite);
      this.imageUrl.set(g.imageUrl);
      this.photoUrl.set(g.imageUrl);
      this.useCutout.set(!!g.cutoutUrl);
      // A cut-out may exist even if the user switched it off: check before offering it.
      const candidate = g.cutoutUrl ?? (g.imageUrl ? `${g.imageUrl}/cutout` : null);
      if (candidate) {
        const probe = new Image();
        probe.onload = () => this.cutoutUrl.set(candidate);
        probe.src = candidate;
      }
    } catch (e) {
      this.toast.error(errorMessage(e, t('garmentForm.notFound')));
      void this.router.navigateByUrl('/armario');
    } finally {
      this.loading.set(false);
    }
  }

  async onFile(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') && file.type !== '') {
      this.toast.error(t('garmentForm.mustBeImage'));
      return;
    }
    this.uploading.set(true);
    try {
      const { blob, url } = await prepareImage(file);
      this.photoUrl.set(url);
      const result = await this.api.uploadPhoto(blob);
      this.imageUrl.set(result.imageUrl);
      this.cutoutUrl.set(result.cutoutUrl);
      this.useCutout.set(true);
      this.analysis.set(result.analysis);
      this.palette.set(result.analysis.palette.map((p) => p.hex));
      this.colorHex.set(result.analysis.primary);
      this.secondaryColorHex.set(result.analysis.secondary);
      if (result.analysis.secondary && this.pattern() === 'solid') this.pattern.set('solid');
      this.toast.success(
        t('garmentForm.colorDetected', { color: colorName(result.analysis.primary) }),
      );
    } catch (e) {
      this.photoUrl.set(this.imageUrl());
      this.toast.error(errorMessage(e, t('garmentForm.photoFailed')));
    } finally {
      this.uploading.set(false);
    }
  }

  removePhoto() {
    this.imageUrl.set(null);
    this.photoUrl.set(null);
    this.cutoutUrl.set(null);
    this.analysis.set(null);
    this.skippedPhoto.set(true);
  }

  pickFromPhoto(event: MouseEvent) {
    const target = this.pickTarget();
    const canvas = this.canvas()?.nativeElement;
    if (!target || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * canvas.height);
    try {
      const hex = pickPixel(canvas, x, y);
      if (target === 'primary') this.colorHex.set(hex);
      else this.secondaryColorHex.set(hex);
      this.pickTarget.set(null);
    } catch {
      this.toast.error(t('garmentForm.cantReadColor'));
    }
  }

  selectCategory(info: CategoryInfo) {
    this.category.set(info.code);
    if (!this.isEdit()) this.applyCategory(info);
  }

  private applyCategory(info: CategoryInfo | undefined) {
    if (!info) return;
    this.styles.set([...info.styles]);
    this.warmth.set(info.warmth);
    this.formality.set(info.formality);
    this.waterproof.set(!!info.waterproof);
    this.seasons.set(defaultSeasons(info.warmth));
    if (info.code === 'jeans' || info.code === 'denim-jacket') this.pattern.set('denim');
    else if (this.pattern() === 'denim') this.pattern.set('solid');
  }

  toggle(list: 'styles' | 'seasons', value: string) {
    this[list].update((items) =>
      items.includes(value) ? items.filter((v) => v !== value) : [...items, value],
    );
  }

  onName(value: string) {
    this.name.set(value);
    this.nameEdited.set(true);
  }

  async save(addAnother = false) {
    if (!this.name().trim()) {
      this.toast.error(t('garmentForm.nameRequired'));
      return;
    }
    const input: GarmentInput = {
      name: this.name().trim(),
      category: this.category(),
      colorHex: this.colorHex(),
      secondaryColorHex: this.secondaryColorHex(),
      palette: this.palette().length ? this.palette() : [this.colorHex()],
      pattern: this.pattern(),
      styles: this.styles(),
      seasons: this.seasons(),
      warmth: this.warmth(),
      formality: this.formality(),
      waterproof: this.waterproof(),
      brand: this.brand().trim() || null,
      notes: this.notes().trim() || null,
      favorite: this.favorite(),
      imageUrl: this.imageUrl(),
      useCutout: this.useCutout(),
    };
    this.saving.set(true);
    try {
      if (this.id()) {
        await this.api.update(this.id()!, input);
        this.toast.success(t('garmentForm.updated'));
      } else {
        await this.api.create(input);
        this.toast.success(t('garmentForm.added'));
      }
      if (addAnother && !this.id()) {
        this.reset();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        await this.router.navigateByUrl(this.id() ? `/armario/${this.id()}` : '/armario');
      }
    } catch (e) {
      this.toast.error(errorMessage(e, t('garmentForm.saveFailed')));
    } finally {
      this.saving.set(false);
    }
  }

  private reset() {
    this.imageUrl.set(null);
    this.photoUrl.set(null);
    this.cutoutUrl.set(null);
    this.analysis.set(null);
    this.skippedPhoto.set(false);
    this.nameEdited.set(false);
    this.brand.set('');
    this.notes.set('');
    this.favorite.set(false);
    this.palette.set([]);
    this.secondaryColorHex.set(null);
    this.pattern.set('solid');
  }

  async remove() {
    if (!this.id() || !confirmAction(t('garmentForm.confirmDelete'))) return;
    try {
      await this.api.remove(this.id()!);
      this.toast.success(t('garmentForm.deleted'));
      await this.router.navigateByUrl('/armario');
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
