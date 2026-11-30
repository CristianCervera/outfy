import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { CatalogService, GarmentsApi } from '../../core/data.service';
import { SLOT_LABELS } from '../../core/labels';
import { Garment } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { GarmentVisual } from '../../shared/garment-visual';
import { Icon } from '../../shared/icon';

const VIEW_KEY = 'outfy.wardrobe.view';

@Component({
  selector: 'app-wardrobe',
  imports: [RouterLink, FormsModule, GarmentVisual, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Mi armario</h1>
          <p>{{ garments().length }} prendas registradas</p>
        </div>
        <div class="row">
          <a class="btn ghost" routerLink="/outfits/nuevo"
            ><app-icon name="layers" />Crear outfit</a
          >
          <a class="btn primary" routerLink="/armario/nueva"
            ><app-icon name="camera" />Añadir prenda</a
          >
        </div>
      </header>

      <div class="toolbar">
        <label class="search">
          <app-icon name="search" />
          <input
            class="input"
            type="search"
            placeholder="Buscar por nombre, marca o color"
            [ngModel]="search()"
            (ngModelChange)="search.set($event)"
          />
        </label>
        <div class="row">
          <button
            class="chip"
            [class.on]="onlyFavorites()"
            (click)="onlyFavorites.set(!onlyFavorites())"
          >
            <app-icon name="heart" />Favoritas
          </button>
          <div class="toggle" role="group" aria-label="Vista">
            <button [class.on]="view() === 'art'" (click)="setView('art')">Dibujo</button>
            <button [class.on]="view() === 'photo'" (click)="setView('photo')">Fotos</button>
          </div>
        </div>
      </div>

      <div class="chips slots">
        <button class="chip" [class.on]="slot() === null" (click)="slot.set(null)">
          Todo <span class="count">{{ garments().length }}</span>
        </button>
        @for (s of slots(); track s.code) {
          <button class="chip" [class.on]="slot() === s.code" (click)="slot.set(s.code)">
            {{ s.label }} <span class="count">{{ s.count }}</span>
          </button>
        }
      </div>

      @if (loading()) {
        <div class="grid">
          @for (i of [1, 2, 3, 4, 5, 6]; track i) {
            <div class="skeleton" style="aspect-ratio: 0.8"></div>
          }
        </div>
      } @else if (!garments().length) {
        <div class="card empty">
          <app-icon name="hanger" />
          <h2>Tu armario está vacío</h2>
          <p>Haz una foto a tu primera prenda: Outfy detectará su color y la dibujará por ti.</p>
          <a class="btn primary" routerLink="/armario/nueva"
            ><app-icon name="camera" />Añadir mi primera prenda</a
          >
        </div>
      } @else if (!filtered().length) {
        <p class="empty">No hay prendas con esos filtros.</p>
      } @else {
        <div class="grid">
          @for (g of filtered(); track g.id) {
            <article class="garment">
              <a [routerLink]="['/armario', g.id]" class="visual" [style.--tint]="g.colorHex">
                <app-garment-visual [garment]="g" [mode]="view()" />
              </a>
              <button
                class="fav"
                [class.on]="g.favorite"
                (click)="toggleFavorite(g)"
                [attr.aria-label]="g.favorite ? 'Quitar de favoritas' : 'Marcar como favorita'"
              >
                <app-icon name="heart" />
              </button>
              <div class="info">
                <a [routerLink]="['/armario', g.id]"
                  ><strong>{{ g.name }}</strong></a
                >
                <span class="meta">
                  <span class="swatch" [style.background]="g.colorHex"></span>{{ g.colorName }} ·
                  {{ categoryLabel(g.category) }}
                </span>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .toolbar {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
    }
    .search {
      position: relative;
      flex: 1;
      min-width: 220px;
      max-width: 420px;
    }
    .search app-icon {
      position: absolute;
      left: 13px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--ink-3);
    }
    .search .input {
      padding-left: 40px;
      border-radius: 999px;
    }
    .toggle {
      display: inline-flex;
      background: var(--surface-2);
      padding: 3px;
      border-radius: 999px;
    }
    .toggle button {
      font: inherit;
      font-size: 0.82rem;
      font-weight: 650;
      border: 0;
      background: transparent;
      color: var(--ink-2);
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
    }
    .toggle button.on {
      background: var(--surface);
      color: var(--ink);
      box-shadow: var(--shadow);
    }
    .slots {
      overflow-x: auto;
      flex-wrap: nowrap;
      padding-bottom: 4px;
      scrollbar-width: none;
    }
    .slots .chip {
      white-space: nowrap;
    }
    .count {
      opacity: 0.6;
      font-weight: 500;
    }
    .grid {
      display: grid;
      gap: 14px;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    }
    @media (min-width: 900px) {
      .grid {
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
      }
    }
    .garment {
      position: relative;
      background: var(--surface);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      overflow: hidden;
      display: grid;
    }
    .visual {
      display: block;
      background: color-mix(in srgb, var(--tint) 10%, var(--surface-2));
    }
    .info {
      padding: 10px 12px 12px;
      display: grid;
      gap: 2px;
      min-width: 0;
    }
    .info a {
      color: inherit;
      text-decoration: none;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .meta {
      font-size: 0.78rem;
      color: var(--ink-2);
      display: flex;
      gap: 6px;
      align-items: center;
      overflow: hidden;
      white-space: nowrap;
    }
    .fav {
      position: absolute;
      top: 8px;
      right: 8px;
      border: 0;
      border-radius: 50%;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      background: color-mix(in srgb, var(--surface) 85%, transparent);
      color: var(--ink-3);
      cursor: pointer;
    }
    .fav.on {
      color: #e0465e;
    }
    .fav.on app-icon {
      fill: currentColor;
    }
  `,
})
export class WardrobePage {
  private readonly api = inject(GarmentsApi);
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  protected readonly garments = signal<Garment[]>([]);
  protected readonly loading = signal(true);
  protected readonly search = signal('');
  protected readonly slot = signal<string | null>(null);
  protected readonly onlyFavorites = signal(false);
  protected readonly view = signal<'art' | 'photo'>(readView());

  protected readonly slots = computed(() => {
    const counts = new Map<string, number>();
    for (const g of this.garments()) {
      const slot = this.catalog.category(g.category)?.slot ?? 'top';
      counts.set(slot, (counts.get(slot) ?? 0) + 1);
    }
    return Object.entries(SLOT_LABELS)
      .filter(([code]) => counts.has(code))
      .map(([code, label]) => ({ code, label, count: counts.get(code)! }));
  });

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.garments().filter((g) => {
      if (this.onlyFavorites() && !g.favorite) return false;
      if (this.slot() && this.catalog.category(g.category)?.slot !== this.slot()) return false;
      if (
        q &&
        ![g.name, g.brand ?? '', g.colorName, this.categoryLabel(g.category)].some((t) =>
          t.toLowerCase().includes(q),
        )
      )
        return false;
      return true;
    });
  });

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

  setView(v: 'art' | 'photo') {
    this.view.set(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* ignore */
    }
  }

  async toggleFavorite(g: Garment) {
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
}

function readView(): 'art' | 'photo' {
  try {
    return localStorage.getItem(VIEW_KEY) === 'photo' ? 'photo' : 'art';
  } catch {
    return 'art';
  }
}
