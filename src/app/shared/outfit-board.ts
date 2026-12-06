import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CatalogService } from '../core/data.service';
import { Garment, Slot } from '../core/models';
import { GarmentVisual } from './garment-visual';
import { TranslatePipe } from '../core/i18n/i18n';

/** Lays the garments of an outfit out like a flat lay. */
@Component({
  selector: 'app-outfit-board',
  imports: [GarmentVisual, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="board" [class.compact]="compact()">
      <div class="col main">
        @for (g of main(); track g.id) {
          <app-garment-visual
            [garment]="g"
            [mode]="mode()"
            [backdrop]="false"
            [class.suggested]="!!g.inspiration"
            [attr.title]="g.inspiration ? g.name + ' · ' + ('shops.suggestedHint' | t) : g.name"
            [title]="g.name"
          />
        }
      </div>
      @if (side().length) {
        <div class="col side">
          @for (g of side(); track g.id) {
            <app-garment-visual
              [garment]="g"
              [mode]="mode()"
              [backdrop]="false"
              [class.suggested]="!!g.inspiration"
              [attr.title]="g.inspiration ? g.name + ' · ' + ('shops.suggestedHint' | t) : g.name"
              [title]="g.name"
            />
          }
        </div>
      }
    </div>
  `,
  styles: `
    app-garment-visual.suggested {
      outline: 1.5px dashed color-mix(in srgb, var(--accent) 55%, transparent);
      outline-offset: -4px;
      border-radius: 12px;
    }
    .board {
      display: flex;
      gap: 8px;
      align-items: center;
      justify-content: center;
      background: var(--surface-2);
      border-radius: var(--radius);
      padding: 14px;
      min-height: 100%;
    }
    .col {
      display: grid;
      gap: 6px;
    }
    .main {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      flex: 2;
    }
    .side {
      flex: 1;
      grid-template-columns: 1fr;
    }
    .main app-garment-visual:only-child,
    .main app-garment-visual:last-child:nth-child(odd) {
      grid-column: span 2;
      max-width: 50%;
      justify-self: center;
      width: 100%;
    }
    .compact {
      padding: 8px;
      gap: 4px;
    }
  `,
})
export class OutfitBoard {
  private readonly catalog = inject(CatalogService);
  readonly garments = input.required<Garment[]>();
  readonly mode = input<'art' | 'photo'>('photo');
  readonly compact = input(false);

  private readonly slotOf = (g: Garment): Slot => this.catalog.category(g.category)?.slot ?? 'top';
  private static readonly ORDER: Slot[] = [
    'outer',
    'mid',
    'top',
    'onepiece',
    'bottom',
    'shoes',
    'accessory',
  ];

  protected readonly main = computed(() =>
    this.garments()
      .filter((g) => !['accessory', 'shoes'].includes(this.slotOf(g)))
      .sort(
        (a, b) =>
          OutfitBoard.ORDER.indexOf(this.slotOf(a)) - OutfitBoard.ORDER.indexOf(this.slotOf(b)),
      ),
  );
  protected readonly side = computed(() =>
    this.garments()
      .filter((g) => ['accessory', 'shoes'].includes(this.slotOf(g)))
      .sort(
        (a, b) =>
          OutfitBoard.ORDER.indexOf(this.slotOf(a)) - OutfitBoard.ORDER.indexOf(this.slotOf(b)),
      ),
  );
}
