import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { OutfitsApi } from '../../core/data.service';
import { STYLE_LABELS } from '../../core/labels';
import { Outfit } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { confirmAction } from '../../shared/confirm';
import { Icon } from '../../shared/icon';
import { OutfitBoard } from '../../shared/outfit-board';
import { ScoreBadge } from '../../shared/score-badge';

const SOURCE_LABELS: Record<string, string> = {
  manual: 'Creado por ti',
  generated: 'Generado',
  today: 'Outfit del día',
};

@Component({
  selector: 'app-outfits',
  imports: [DatePipe, RouterLink, Icon, OutfitBoard, ScoreBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Mis outfits</h1>
          <p>{{ outfits().length }} combinaciones guardadas</p>
        </div>
        <div class="row">
          <a class="btn ghost" routerLink="/outfits/nuevo"><app-icon name="plus" />Crear a mano</a>
          <a class="btn primary" routerLink="/outfits/generar"
            ><app-icon name="sparkles" />Generar</a
          >
        </div>
      </header>

      <div class="chips">
        <button class="chip" [class.on]="filter() === 'all'" (click)="filter.set('all')">
          Todos
        </button>
        <button class="chip" [class.on]="filter() === 'fav'" (click)="filter.set('fav')">
          <app-icon name="heart" />Favoritos
        </button>
        @for (s of usedStyles(); track s) {
          <button class="chip" [class.on]="filter() === s" (click)="filter.set(s)">
            {{ styleLabels[s] }}
          </button>
        }
      </div>

      @if (loading()) {
        <div class="grid">
          @for (i of [1, 2, 3]; track i) {
            <div class="skeleton" style="height: 320px"></div>
          }
        </div>
      } @else if (!outfits().length) {
        <div class="card empty">
          <app-icon name="layers" />
          <h2>Todavía no tienes outfits</h2>
          <p>Pide a Outfy que combine tu ropa según el estilo que quieras, o crea uno a mano.</p>
          <a class="btn primary" routerLink="/outfits/generar"
            ><app-icon name="sparkles" />Generar outfits</a
          >
        </div>
      } @else {
        <div class="grid">
          @for (o of filtered(); track o.id) {
            <article class="outfit card">
              <a [routerLink]="['/outfits', o.id]" class="board"
                ><app-outfit-board [garments]="o.garments" [compact]="true"
              /></a>
              <div class="body">
                <div class="row">
                  <h3>{{ o.name }}</h3>
                  <span class="spacer"></span>
                  @if (o.score !== null) {
                    <app-score [value]="o.score" />
                  }
                </div>
                <div class="row small">
                  @if (o.style) {
                    <span class="badge accent">{{ styleLabels[o.style] }}</span>
                  }
                  <span class="badge">{{ sourceLabels[o.source] }}</span>
                  @if (o.occasion) {
                    <span class="badge">{{ o.occasion }}</span>
                  }
                </div>
                <p class="small muted">
                  @if (o.timesWorn) {
                    Usado {{ o.timesWorn }} {{ o.timesWorn === 1 ? 'vez' : 'veces' }} · último
                    {{ o.lastWornAt | date: 'd MMM' : undefined : 'es' }}
                  } @else {
                    Aún sin estrenar
                  }
                </p>
                <div class="row actions">
                  <button class="btn sm primary" (click)="wear(o)">
                    <app-icon name="check" />Me lo pongo
                  </button>
                  <button
                    class="btn sm icon ghost"
                    [class.fav]="o.favorite"
                    (click)="toggleFavorite(o)"
                    aria-label="Favorito"
                  >
                    <app-icon name="heart" />
                  </button>
                  <a class="btn sm icon ghost" [routerLink]="['/outfits', o.id]" aria-label="Editar"
                    ><app-icon name="edit"
                  /></a>
                  <button class="btn sm icon ghost" (click)="remove(o)" aria-label="Eliminar">
                    <app-icon name="trash" />
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .grid {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
    }
    .outfit {
      padding: 0;
      overflow: hidden;
      display: grid;
    }
    .board {
      display: block;
      height: 230px;
    }
    .board app-outfit-board {
      height: 100%;
      display: block;
    }
    .board ::ng-deep .board {
      border-radius: 0;
    }
    .body {
      padding: 14px;
      display: grid;
      gap: 8px;
    }
    .actions {
      margin-top: 4px;
    }
    .fav {
      color: #e0465e;
    }
    .fav app-icon {
      fill: currentColor;
    }
  `,
})
export class OutfitsPage {
  private readonly api = inject(OutfitsApi);
  private readonly toast = inject(ToastService);
  protected readonly styleLabels = STYLE_LABELS;
  protected readonly sourceLabels = SOURCE_LABELS;

  protected readonly outfits = signal<Outfit[]>([]);
  protected readonly loading = signal(true);
  protected readonly filter = signal<string>('all');
  protected readonly usedStyles = computed(() => [
    ...new Set(
      this.outfits()
        .map((o) => o.style)
        .filter((s): s is string => !!s),
    ),
  ]);
  protected readonly filtered = computed(() => {
    const f = this.filter();
    return this.outfits().filter((o) => f === 'all' || (f === 'fav' ? o.favorite : o.style === f));
  });

  constructor() {
    void this.load();
  }

  async load() {
    try {
      this.outfits.set(await this.api.list());
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  private replace(o: Outfit) {
    this.outfits.update((list) => list.map((x) => (x.id === o.id ? o : x)));
  }

  async wear(o: Outfit) {
    try {
      this.replace(await this.api.wear(o.id));
      this.toast.success('Anotado en tu historial');
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  async toggleFavorite(o: Outfit) {
    try {
      this.replace(await this.api.update(o.id, { favorite: !o.favorite }));
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  async remove(o: Outfit) {
    if (!confirmAction(`¿Eliminar el outfit «${o.name}»? Las prendas no se borran.`)) return;
    try {
      await this.api.remove(o.id);
      this.outfits.update((list) => list.filter((x) => x.id !== o.id));
      this.toast.success('Outfit eliminado');
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
