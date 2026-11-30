import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Garment } from '../core/models';
import { GarmentArt } from './garment-art';

/** Shows a garment either as its photo or as the drawing. */
@Component({
  selector: 'app-garment-visual',
  imports: [GarmentArt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mode() === 'photo' && garment().thumbUrl) {
      <img [src]="garment().thumbUrl" [alt]="garment().name" loading="lazy" />
    } @else {
      <app-garment-art
        [category]="garment().category"
        [color]="garment().colorHex"
        [secondary]="garment().secondaryColorHex"
        [pattern]="garment().pattern"
        [label]="garment().name"
      />
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      padding: 8%;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: var(--radius-sm);
    }
    :host:has(img) {
      padding: 0;
    }
    app-garment-art {
      width: 100%;
    }
  `,
})
export class GarmentVisual {
  readonly garment = input.required<Garment>();
  readonly mode = input<'art' | 'photo'>('art');
}
