import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { Garment } from '../core/models';
import { GarmentArt } from './garment-art';

/**
 * Shows a garment the most realistic way available:
 * - `photo` (default): the cut-out on a studio backdrop like a product shot,
 *   else the original photo, else the illustration;
 * - `art`: always the illustration.
 */
@Component({
  selector: 'app-garment-visual',
  imports: [GarmentArt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.studio]': 'backdrop()',
    '[class.cut]': "kind() === 'cutout'",
    '[class.photo]': "kind() === 'photo'",
  },
  template: `
    @switch (kind()) {
      @case ('cutout') {
        <img
          [src]="src()"
          [alt]="garment().name"
          loading="lazy"
          decoding="async"
          (error)="failed.set(true)"
        />
      }
      @case ('photo') {
        <img
          [src]="src()"
          [alt]="garment().name"
          loading="lazy"
          decoding="async"
          (error)="failed.set(true)"
        />
      }
      @default {
        <app-garment-art
          [category]="garment().category"
          [color]="garment().colorHex"
          [secondary]="garment().secondaryColorHex"
          [pattern]="garment().pattern"
          [label]="garment().name"
        />
      }
    }
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      padding: 10%;
      border-radius: inherit;
      overflow: hidden;
    }
    :host(.studio) {
      background:
        radial-gradient(70% 55% at 50% 40%, rgb(255 255 255 / 0.55), transparent 70%), var(--studio);
    }
    /* Absolutely positioned so the image sizes correctly in any container (grid, flex, rail). */
    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    :host(.cut) img {
      inset: 9%;
      width: 82%;
      height: 82%;
      object-fit: contain;
      filter: drop-shadow(0 10px 12px rgb(0 0 0 / 0.16)) drop-shadow(0 2px 3px rgb(0 0 0 / 0.12));
    }
    :host(.photo) img {
      object-fit: cover;
    }
    app-garment-art {
      width: 100%;
    }
  `,
})
export class GarmentVisual {
  readonly garment = input.required<Garment>();
  readonly mode = input<'photo' | 'art'>('photo');
  /** Use the full-size images instead of thumbnails (detail pages). */
  readonly large = input(false);
  /** Paint the neutral studio backdrop behind the garment. */
  readonly backdrop = input(true);

  protected readonly failed = signal(false);

  protected readonly kind = computed<'cutout' | 'photo' | 'art'>(() => {
    const g = this.garment();
    if (this.mode() === 'art' || this.failed()) return 'art';
    if (g.cutoutThumbUrl) return 'cutout';
    if (g.thumbUrl) return 'photo';
    return 'art';
  });

  protected readonly src = computed(() => {
    const g = this.garment();
    if (this.kind() === 'cutout') return this.large() ? g.cutoutUrl : g.cutoutThumbUrl;
    return this.large() ? g.imageUrl : g.thumbUrl;
  });
}
