import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { colorKey, colorName } from '../../core/color';
import { CatalogService, GarmentsApi } from '../../core/data.service';
import { TranslatePipe } from '../../core/i18n/i18n';
import { SLOTS, slotLabel } from '../../core/labels';
import { Garment } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { GarmentVisual } from '../../shared/garment-visual';
import { Icon } from '../../shared/icon';

type Sort = 'recent' | 'worn' | 'name' | 'color' | 'type';
type Layout = 'closet' | 'grid';
type Visual = 'photo' | 'art';

const PREFS_KEY = 'outfy.wardrobe.prefs';
const NEW_DAYS = 7;

interface Prefs {
  layout: Layout;
  visual: Visual;
  sort: Sort;
}

function readPrefs(): Prefs {
  const fallback: Prefs = { layout: 'closet', visual: 'photo', sort: 'recent' };
  try {
    return {
      ...fallback,
      ...(JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as Partial<Prefs>),
    };
  } catch {
    return fallback;
  }
}

@Component({
  selector: 'app-wardrobe',
  imports: [RouterLink, FormsModule, NgTemplateOutlet, GarmentVisual, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wardrobe.html',
  styleUrl: './wardrobe.scss',
})
export class WardrobePage {
  private readonly api = inject(GarmentsApi);
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  protected readonly garments = signal<Garment[]>([]);
  protected readonly loading = signal(true);
  protected readonly search = signal('');
  protected readonly slot = signal<string | null>(null);
  protected readonly color = signal<string | null>(null);
  protected readonly onlyFavorites = signal(false);
  protected readonly prefs = signal<Prefs>(readPrefs());

  protected readonly colorName = colorName;
  protected readonly slotLabel = slotLabel;

  /** Headline numbers for the header. */
  protected readonly stats = computed(() => {
    const list = this.garments();
    const mostWorn = [...list].sort((a, b) => b.timesWorn - a.timesWorn)[0];
    return {
      total: list.length,
      favorites: list.filter((g) => g.favorite).length,
      neverWorn: list.filter((g) => !g.timesWorn).length,
      mostWorn: mostWorn?.timesWorn ? mostWorn : null,
    };
  });

  /** Share of each named colour in the wardrobe, biggest first. */
  protected readonly palette = computed(() => {
    const groups = new Map<string, { key: string; hex: string; count: number }>();
    for (const g of this.garments()) {
      const key = colorKey(g.colorHex);
      const entry = groups.get(key) ?? { key, hex: g.colorHex, count: 0 };
      entry.count++;
      groups.set(key, entry);
    }
    const total = this.garments().length || 1;
    return [...groups.values()]
      .sort((a, b) => b.count - a.count)
      .map((c) => ({ ...c, share: (c.count / total) * 100 }));
  });

  protected readonly slots = computed(() => {
    const counts = new Map<string, number>();
    for (const g of this.garments())
      counts.set(this.slotOf(g), (counts.get(this.slotOf(g)) ?? 0) + 1);
    return SLOTS.filter((code) => counts.has(code)).map((code) => ({
      code,
      label: slotLabel(code),
      count: counts.get(code)!,
    }));
  });

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const list = this.garments().filter((g) => {
      if (this.onlyFavorites() && !g.favorite) return false;
      if (this.slot() && this.slotOf(g) !== this.slot()) return false;
      if (this.color() && colorKey(g.colorHex) !== this.color()) return false;
      if (
        q &&
        ![g.name, g.brand ?? '', colorName(g.colorHex), this.categoryLabel(g.category)].some((s) =>
          s.toLowerCase().includes(q),
        )
      )
        return false;
      return true;
    });
    return this.sorted(list);
  });

  /** Closet layout: one shelf per kind of garment. */
  protected readonly shelves = computed(() =>
    SLOTS.map((code) => ({
      code,
      label: slotLabel(code),
      items: this.filtered().filter((g) => this.slotOf(g) === code),
    })).filter((s) => s.items.length),
  );

  constructor() {
    void this.load();
  }

  async load() {
    try {
      this.garments.set(await this.api.list());
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  categoryLabel(code: string) {
    return this.catalog.category(code)?.label ?? code;
  }

  isNew(g: Garment) {
    return Date.now() - new Date(g.createdAt).getTime() < NEW_DAYS * 86_400_000;
  }

  setPref<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    this.prefs.update((p) => ({ ...p, [key]: value }));
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(this.prefs()));
    } catch {
      /* ignore */
    }
  }

  toggleColor(key: string) {
    this.color.update((c) => (c === key ? null : key));
  }

  openShelf(slot: string) {
    this.slot.set(slot);
    this.setPref('layout', 'grid');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async toggleFavorite(g: Garment, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    const favorite = !g.favorite;
    this.garments.update((list) => list.map((x) => (x.id === g.id ? { ...x, favorite } : x)));
    try {
      await this.api.update(g.id, { favorite });
    } catch (e) {
      this.garments.update((list) =>
        list.map((x) => (x.id === g.id ? { ...x, favorite: !favorite } : x)),
      );
      this.toast.error(errorMessage(e));
    }
  }

  private slotOf(g: Garment) {
    return this.catalog.category(g.category)?.slot ?? 'top';
  }

  private sorted(list: Garment[]) {
    const by = this.prefs().sort;
    const sorted = [...list];
    if (by === 'recent') sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (by === 'worn')
      sorted.sort((a, b) => b.timesWorn - a.timesWorn || a.name.localeCompare(b.name));
    if (by === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (by === 'type')
      sorted.sort((a, b) =>
        this.categoryLabel(a.category).localeCompare(this.categoryLabel(b.category)),
      );
    if (by === 'color') {
      // Hue order with neutrals last, so the grid reads like a colour-sorted rail.
      const hue = (hex: string) => {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        if (max - min < 0.12) return 400 + (1 - max) * 100; // greys: light to dark
        const d = max - min;
        const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return (h * 60 + 360) % 360;
      };
      sorted.sort((a, b) => hue(a.colorHex) - hue(b.colorHex));
    }
    return sorted;
  }
}
