import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { contrastFor, shade } from '../core/color';
import { SHAPES } from './garment-shapes';

let uid = 0;

/** Draws a garment silhouette in its colours and pattern. */
@Component({
  selector: 'app-garment-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 100 100" [attr.aria-label]="label()" role="img">
      <defs>
        @switch (pattern()) {
          @case ('striped') {
            <pattern [attr.id]="patternId" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" [attr.fill]="color()" />
              <rect width="8" height="3" [attr.fill]="second()" />
            </pattern>
          }
          @case ('checked') {
            <pattern [attr.id]="patternId" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" [attr.fill]="color()" />
              <rect width="12" height="4" [attr.fill]="second()" opacity="0.55" />
              <rect width="4" height="12" [attr.fill]="second()" opacity="0.55" />
            </pattern>
          }
          @case ('dotted') {
            <pattern [attr.id]="patternId" width="9" height="9" patternUnits="userSpaceOnUse">
              <rect width="9" height="9" [attr.fill]="color()" />
              <circle cx="4.5" cy="4.5" r="1.6" [attr.fill]="second()" />
            </pattern>
          }
          @case ('floral') {
            <pattern [attr.id]="patternId" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" [attr.fill]="color()" />
              <g [attr.fill]="second()">
                <circle cx="4" cy="4" r="1.6" />
                <circle cx="7" cy="4" r="1.6" />
                <circle cx="5.5" cy="1.6" r="1.6" />
                <circle cx="5.5" cy="6.4" r="1.6" />
                <circle cx="12" cy="12" r="1.3" />
                <circle cx="14.4" cy="12" r="1.3" />
                <circle cx="13.2" cy="10" r="1.3" />
                <circle cx="13.2" cy="14" r="1.3" />
              </g>
              <circle cx="5.5" cy="4" r="0.9" [attr.fill]="color()" />
            </pattern>
          }
          @case ('printed') {
            <pattern [attr.id]="patternId" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect width="20" height="20" [attr.fill]="color()" />
              <path
                d="M0 14 Q5 6 10 14 T20 14"
                [attr.stroke]="second()"
                stroke-width="2"
                fill="none"
              />
              <path d="M2 4 L6 1 L8 6 Z" [attr.fill]="second()" />
            </pattern>
          }
          @case ('denim') {
            <pattern
              [attr.id]="patternId"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="4" height="4" [attr.fill]="color()" />
              <rect width="1" height="4" [attr.fill]="denimLine()" />
            </pattern>
          }
        }
        <linearGradient [attr.id]="shadeId" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.28" />
          <stop offset="0.5" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#000" stop-opacity="0.18" />
        </linearGradient>
      </defs>
      <g
        [attr.stroke]="outline()"
        stroke-width="1.3"
        stroke-linejoin="round"
        stroke-linecap="round"
      >
        @for (d of shape().body; track $index) {
          <path [attr.d]="d" [attr.fill]="fill()" />
          <path [attr.d]="d" [attr.fill]="'url(#' + shadeId + ')'" stroke="none" />
        }
        @for (d of shape().trim ?? []; track $index) {
          <path [attr.d]="d" [attr.fill]="trim()" />
        }
        @for (d of shape().lines ?? []; track $index) {
          <path [attr.d]="d" fill="none" stroke-width="1" [attr.stroke]="detail()" />
        }
        @for (c of shape().dots ?? []; track $index) {
          <circle
            [attr.cx]="c[0]"
            [attr.cy]="c[1]"
            [attr.r]="c[2]"
            [attr.fill]="detail()"
            stroke="none"
          />
        }
      </g>
    </svg>
  `,
  styles: `
    :host {
      display: block;
      aspect-ratio: 1;
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
      filter: drop-shadow(0 2px 3px rgb(0 0 0 / 0.12));
    }
  `,
})
export class GarmentArt {
  readonly category = input.required<string>();
  readonly color = input('#9e9e9e');
  readonly secondary = input<string | null | undefined>(null);
  readonly pattern = input<string>('solid');
  readonly label = input<string>('');

  protected readonly patternId = `gp-${++uid}`;
  protected readonly shadeId = `gs-${uid}`;

  protected readonly shape = computed(() => SHAPES[this.category()] ?? SHAPES['tshirt']);
  protected readonly second = computed(() => this.secondary() || contrastFor(this.color()));
  protected readonly fill = computed(() =>
    this.pattern() === 'solid' ? this.color() : `url(#${this.patternId})`,
  );
  protected readonly outline = computed(() => shade(this.color(), 0.45));
  protected readonly detail = computed(() => shade(this.color(), 0.35));
  protected readonly trim = computed(() => {
    const cat = this.category();
    // Soles and similar trims look right in a neutral, the rest in a darker tone.
    if (['sneakers'].includes(cat)) return '#f4f2ee';
    if (['shoes', 'loafers', 'boots', 'heels', 'sandals'].includes(cat))
      return shade(this.color(), 0.5);
    if (cat === 'belt') return '#c9a227';
    return this.secondary() || shade(this.color(), 0.15);
  });
  protected readonly denimLine = computed(() => shade(this.color(), -0.25));
}
