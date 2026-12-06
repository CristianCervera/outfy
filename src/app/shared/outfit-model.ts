import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { contrastFor, shade } from '../core/color';
import { BODIES, FigureKind, mannequin, wornShape, type WornShape } from '../core/figure';
import { FigurePreference } from '../core/figure-preference';
import { TranslatePipe } from '../core/i18n/i18n';
import { Garment } from '../core/models';
import { MATERIALS, type Material } from './garment-shapes';

let uid = 0;

interface Piece {
  garment: Garment;
  index: number;
  layer: number;
  shape: WornShape;
  material: Material;
  fill: string;
  trim: string;
  outline: string;
  detail: string;
  second: string;
}

/**
 * An outfit worn by a fashion mannequin (women's or men's, from the user's
 * profile): each garment is drawn on the body in its colours, pattern and
 * fabric, stacked in the order clothes are put on.
 */
@Component({
  selector: 'app-outfit-model',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 200 520" role="img" [attr.aria-label]="label()">
      <defs>
        <!-- Fabrics: noise lit as a relief, multiplied onto the colour. -->
        @for (m of fabrics; track m.id) {
          <filter
            [attr.id]="ids + '-' + m.id"
            x="0"
            y="0"
            width="200"
            height="520"
            filterUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB"
          >
            @if (m.diffuse) {
              <feTurbulence
                type="fractalNoise"
                [attr.baseFrequency]="m.freq"
                numOctaves="1"
                [attr.seed]="m.seed"
                result="n"
              />
              <feDiffuseLighting
                in="n"
                [attr.surfaceScale]="m.scale"
                diffuseConstant="1.12"
                lighting-color="#fff"
                result="l"
              >
                <feDistantLight azimuth="235" elevation="60" />
              </feDiffuseLighting>
              <feComposite
                in="SourceGraphic"
                in2="l"
                operator="arithmetic"
                k1="1.12"
                k2="0"
                k3="0"
                k4="0"
                result="lit"
              />
              <feComposite in="lit" in2="SourceAlpha" operator="in" />
            } @else {
              <feTurbulence
                type="fractalNoise"
                [attr.baseFrequency]="m.freq"
                numOctaves="2"
                [attr.seed]="m.seed"
                result="n"
              />
              <feSpecularLighting
                in="n"
                [attr.surfaceScale]="m.scale"
                specularConstant="0.7"
                specularExponent="16"
                lighting-color="#fff"
                result="s"
              >
                <feDistantLight azimuth="240" elevation="45" />
              </feSpecularLighting>
              <feComposite in="s" in2="SourceAlpha" operator="in" result="shine" />
              <feComposite
                in="SourceGraphic"
                in2="shine"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3="0.3"
                k4="0"
                result="all"
              />
              <feComposite in="all" in2="SourceAlpha" operator="in" />
            }
          </filter>
        }
        <!-- Patterns, one per patterned garment. -->
        @for (p of pieces(); track p.index) {
          @switch (p.garment.pattern) {
            @case ('striped') {
              <pattern
                [attr.id]="ids + '-p' + p.index"
                width="10"
                height="9"
                patternUnits="userSpaceOnUse"
              >
                <rect width="10" height="9" [attr.fill]="p.garment.colorHex" />
                <rect width="10" height="3.4" [attr.fill]="p.second" />
              </pattern>
            }
            @case ('checked') {
              <pattern
                [attr.id]="ids + '-p' + p.index"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
              >
                <rect width="14" height="14" [attr.fill]="p.garment.colorHex" />
                <rect width="14" height="5" [attr.fill]="p.second" opacity="0.5" />
                <rect width="5" height="14" [attr.fill]="p.second" opacity="0.5" />
              </pattern>
            }
            @case ('dotted') {
              <pattern
                [attr.id]="ids + '-p' + p.index"
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <rect width="10" height="10" [attr.fill]="p.garment.colorHex" />
                <circle cx="5" cy="5" r="1.6" [attr.fill]="p.second" />
              </pattern>
            }
            @case ('floral') {
              <pattern
                [attr.id]="ids + '-p' + p.index"
                width="18"
                height="18"
                patternUnits="userSpaceOnUse"
              >
                <rect width="18" height="18" [attr.fill]="p.garment.colorHex" />
                <g [attr.fill]="p.second">
                  <circle cx="5" cy="5" r="1.8" />
                  <circle cx="8.4" cy="5" r="1.8" />
                  <circle cx="6.7" cy="2.3" r="1.8" />
                  <circle cx="6.7" cy="7.7" r="1.8" />
                  <circle cx="13.5" cy="13.5" r="1.4" />
                  <circle cx="16" cy="13.5" r="1.4" />
                  <circle cx="14.7" cy="11.4" r="1.4" />
                  <circle cx="14.7" cy="15.6" r="1.4" />
                </g>
                <circle cx="6.7" cy="5" r="1" [attr.fill]="p.garment.colorHex" />
              </pattern>
            }
            @case ('printed') {
              <pattern
                [attr.id]="ids + '-p' + p.index"
                width="22"
                height="22"
                patternUnits="userSpaceOnUse"
              >
                <rect width="22" height="22" [attr.fill]="p.garment.colorHex" />
                <path
                  d="M0 15 Q5.5 7 11 15 T22 15"
                  [attr.stroke]="p.second"
                  stroke-width="2"
                  fill="none"
                />
              </pattern>
            }
            @case ('denim') {
              <pattern
                [attr.id]="ids + '-p' + p.index"
                width="3"
                height="3"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-35)"
              >
                <rect width="3" height="3" [attr.fill]="p.garment.colorHex" />
                <rect width="1" height="3" [attr.fill]="p.second" opacity="0.55" />
              </pattern>
            }
          }
        }
        <linearGradient [attr.id]="ids + '-round'" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity="0.24" />
          <stop offset="0.25" stop-color="#000" stop-opacity="0.02" />
          <stop offset="0.48" stop-color="#fff" stop-opacity="0.1" />
          <stop offset="0.75" stop-color="#000" stop-opacity="0.02" />
          <stop offset="1" stop-color="#000" stop-opacity="0.26" />
        </linearGradient>
        <linearGradient [attr.id]="ids + '-skin'" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" [attr.stop-color]="skinShade" />
          <stop offset="0.45" [attr.stop-color]="skin" />
          <stop offset="1" [attr.stop-color]="skinShade" />
        </linearGradient>
        <radialGradient [attr.id]="ids + '-floor'" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#000" stop-opacity="0.18" />
          <stop offset="1" stop-color="#000" stop-opacity="0" />
        </radialGradient>
      </defs>

      <ellipse
        cx="100"
        [attr.cy]="floorY()"
        rx="58"
        ry="9"
        [attr.fill]="'url(#' + ids + '-floor)'"
      />

      <!-- Mannequin -->
      <g [attr.stroke]="skinLine" stroke-width="0.6">
        @for (d of figure().shapes; track $index) {
          <path [attr.d]="d" [attr.fill]="'url(#' + ids + '-skin)'" />
        }
      </g>
      <g fill="none" [attr.stroke]="skinLine" stroke-width="0.6" opacity="0.6">
        @for (d of figure().lines; track $index) {
          <path [attr.d]="d" />
        }
      </g>

      <!-- Clothes, in dressing order -->
      @for (p of pieces(); track p.index) {
        <g class="piece">
          <g [attr.filter]="'url(#' + ids + '-' + p.material + ')'">
            @for (d of p.shape.body; track $index) {
              <path [attr.d]="d" [attr.fill]="p.fill" />
            }
          </g>
          @for (d of p.shape.body; track $index) {
            <path [attr.d]="d" [attr.fill]="'url(#' + ids + '-round)'" />
            <path
              [attr.d]="d"
              fill="none"
              [attr.stroke]="p.outline"
              stroke-width="0.7"
              stroke-opacity="0.6"
              stroke-linejoin="round"
            />
          }
          @for (d of p.shape.trim ?? []; track $index) {
            <path
              [attr.d]="d"
              [attr.fill]="p.trim"
              [attr.stroke]="p.outline"
              stroke-width="0.5"
              stroke-opacity="0.6"
            />
          }
          <g fill="none" stroke-linecap="round">
            @for (d of p.shape.lines ?? []; track $index) {
              <path [attr.d]="d" [attr.stroke]="p.detail" stroke-width="0.8" stroke-opacity="0.8" />
            }
          </g>
          @for (c of p.shape.dots ?? []; track $index) {
            <circle [attr.cx]="c[0]" [attr.cy]="c[1]" r="1.5" [attr.fill]="p.detail" />
          }
        </g>
      }
    </svg>
    @if (switchable()) {
      <div class="switch" role="group" [attr.aria-label]="'model.figure' | t">
        <button
          [class.on]="kind() === 'female'"
          (click)="pref.set('female')"
          [title]="'model.female' | t"
        >
          {{ 'model.femaleShort' | t }}
        </button>
        <button
          [class.on]="kind() === 'male'"
          (click)="pref.set('male')"
          [title]="'model.male' | t"
        >
          {{ 'model.maleShort' | t }}
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      min-height: 120px;
    }
    /* Absolutely positioned: the figure always fits the box, whatever the container. */
    svg {
      position: absolute;
      inset: 4px 0;
      width: 100%;
      height: calc(100% - 8px);
      display: block;
      overflow: visible;
      filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.08));
    }
    .switch {
      position: absolute;
      left: 8px;
      bottom: 8px;
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: var(--surface);
      box-shadow: var(--shadow);
    }
    .switch button {
      font: inherit;
      font-size: 0.72rem;
      font-weight: 700;
      border: 0;
      background: transparent;
      color: var(--ink-2);
      padding: 4px 9px;
      border-radius: 999px;
      cursor: pointer;
    }
    .switch button.on {
      background: var(--ink);
      color: var(--bg);
    }
  `,
})
export class OutfitModel {
  protected readonly pref = inject(FigurePreference);
  readonly garments = input.required<Garment[]>();
  /** Force a body; by default the user's. */
  readonly figureKind = input<FigureKind | null>(null);
  /** Show the women's/men's switch (only where there is room). */
  readonly showSwitch = input(false);
  readonly label = input('');

  protected readonly ids = `om${++uid}`;
  protected readonly skin = '#e4ddd3';
  protected readonly skinShade = '#cfc6ba';
  protected readonly skinLine = '#b7ad9f';
  protected readonly fabrics = [
    { id: 'cotton', diffuse: true, freq: '2.4', scale: '0.3', seed: 3 },
    { id: 'knit', diffuse: true, freq: '2.6 0.25', scale: '0.6', seed: 4 },
    { id: 'denim', diffuse: true, freq: '3 1.2', scale: '0.5', seed: 8 },
    { id: 'wool', diffuse: true, freq: '2', scale: '0.4', seed: 6 },
    { id: 'leather', diffuse: false, freq: '0.03', scale: '4', seed: 5 },
    { id: 'silk', diffuse: false, freq: '0.015 0.04', scale: '6', seed: 11 },
    { id: 'technical', diffuse: false, freq: '0.03 0.02', scale: '3', seed: 9 },
  ];

  protected readonly kind = computed<FigureKind>(() => this.figureKind() ?? this.pref.kind());
  protected readonly switchable = computed(
    () => this.showSwitch() && !this.figureKind() && this.pref.switchable(),
  );
  private readonly body = computed(() => BODIES[this.kind()]);
  protected readonly figure = computed(() => mannequin(this.body()));
  protected readonly floorY = computed(() => {
    const leg = this.body().leg;
    return leg[leg.length - 1].y + this.body().foot.length + 2;
  });

  protected readonly pieces = computed<Piece[]>(() => {
    const body = this.body();
    return this.garments()
      .map((garment, index) => {
        const worn = wornShape(body, garment.category);
        if (!worn) return null;
        const color = garment.colorHex;
        const isShoe = worn.layer === 4;
        return {
          garment,
          index,
          layer: worn.layer,
          shape: worn.shape,
          material: MATERIALS[garment.category] ?? 'cotton',
          fill: garment.pattern === 'solid' ? color : `url(#${this.ids}-p${index})`,
          trim:
            garment.category === 'sneakers'
              ? '#f2efe9'
              : isShoe
                ? shade(color, 0.55)
                : garment.category === 'belt'
                  ? '#c9a227'
                  : shade(color, 0.18),
          outline: shade(color, 0.5),
          detail: shade(color, 0.38),
          second:
            garment.secondaryColorHex ||
            (garment.pattern === 'denim' ? shade(color, -0.2) : contrastFor(color)),
        } satisfies Piece;
      })
      .filter((p): p is Piece => !!p)
      .sort((a, b) => a.layer - b.layer);
  });
}
