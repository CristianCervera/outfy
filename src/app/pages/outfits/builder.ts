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
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { CatalogService, GarmentsApi, OutfitsApi } from '../../core/data.service';
import { SLOTS, slotLabel, styleLabel } from '../../core/labels';
import { t, TranslatePipe } from '../../core/i18n/i18n';
import { Garment, Suggestion } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { confirmAction } from '../../shared/confirm';
import { GarmentVisual } from '../../shared/garment-visual';
import { Icon } from '../../shared/icon';
import { OutfitBoard } from '../../shared/outfit-board';
import { ScoreBadge } from '../../shared/score-badge';

@Component({
  selector: 'app-builder',
  imports: [FormsModule, RouterLink, Icon, OutfitBoard, ScoreBadge, GarmentVisual, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './builder.html',
  styleUrl: './builder.scss',
})
export class BuilderPage {
  private readonly outfitsApi = inject(OutfitsApi);
  private readonly garmentsApi = inject(GarmentsApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly catalog = inject(CatalogService);
  protected readonly styleLabel = styleLabel;

  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly wardrobe = signal<Garment[]>([]);
  protected readonly selectedIds = signal<string[]>([]);
  protected readonly name = signal('');
  protected readonly style = signal<string | null>(null);
  protected readonly occasion = signal('');
  protected readonly notes = signal('');
  protected readonly evaluation = signal<Suggestion | null>(null);
  protected readonly saving = signal(false);
  protected readonly slotFilter = signal<string | null>(null);

  protected readonly selected = computed(() => {
    const byId = new Map(this.wardrobe().map((g) => [g.id, g]));
    return this.selectedIds()
      .map((id) => byId.get(id))
      .filter((g): g is Garment => !!g);
  });
  protected readonly groups = computed(() => {
    const slotOf = (g: Garment) => this.catalog.category(g.category)?.slot ?? 'top';
    return SLOTS.filter((slot) => !this.slotFilter() || this.slotFilter() === slot)
      .map((slot) => ({
        slot,
        label: slotLabel(slot),
        items: this.wardrobe().filter((g) => slotOf(g) === slot),
      }))
      .filter((g) => g.items.length);
  });
  protected readonly allSlots = computed(() => {
    const present = new Set<string>(
      this.wardrobe().map((g) => this.catalog.category(g.category)?.slot ?? 'top'),
    );
    return SLOTS.filter((slot) => present.has(slot)).map(
      (slot) => [slot, slotLabel(slot)] as const,
    );
  });

  private evalTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    void this.garmentsApi
      .list()
      .then((w) => this.wardrobe.set(w))
      .catch((e) => this.toast.error(errorMessage(e)));
    effect(() => {
      const id = this.id();
      if (id) void this.load(id);
    });
    // Re-evaluate the combination shortly after each change.
    effect(() => {
      const ids = this.selectedIds();
      const style = this.style();
      clearTimeout(this.evalTimer);
      if (!ids.length) {
        this.evaluation.set(null);
        return;
      }
      this.evalTimer = setTimeout(() => {
        this.outfitsApi
          .evaluate(ids, style)
          .then((r) => this.evaluation.set(r))
          .catch(() => null);
      }, 350);
    });
  }

  private async load(id: string) {
    try {
      const o = await this.outfitsApi.get(id);
      this.name.set(o.name);
      this.style.set(o.style);
      this.occasion.set(o.occasion ?? '');
      this.notes.set(o.notes ?? '');
      this.selectedIds.set(o.garments.map((g) => g.id));
    } catch (e) {
      this.toast.error(errorMessage(e, t('builder.notFound')));
      void this.router.navigateByUrl('/outfits');
    }
  }

  toggle(g: Garment) {
    this.selectedIds.update((ids) =>
      ids.includes(g.id) ? ids.filter((x) => x !== g.id) : [...ids, g.id],
    );
  }

  async save() {
    if (!this.selectedIds().length) {
      this.toast.error(t('builder.pickOne'));
      return;
    }
    const payload = {
      name: this.name().trim() || t('builder.defaultName'),
      garmentIds: this.selectedIds(),
      style: this.style(),
      occasion: this.occasion().trim() || null,
      notes: this.notes().trim() || null,
    };
    this.saving.set(true);
    try {
      if (this.id()) await this.outfitsApi.update(this.id()!, payload);
      else await this.outfitsApi.create({ ...payload, source: 'manual' });
      this.toast.success(t('builder.saved'));
      await this.router.navigateByUrl('/outfits');
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }

  async remove() {
    if (!this.id() || !confirmAction(t('builder.confirmDelete'))) return;
    try {
      await this.outfitsApi.remove(this.id()!);
      this.toast.success(t('builder.deleted'));
      await this.router.navigateByUrl('/outfits');
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
