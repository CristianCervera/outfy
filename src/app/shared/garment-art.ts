import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { contrastFor, shade } from '../core/color';
import { FOLDS, MATERIALS, SHAPES, STITCHES, type Material } from './garment-shapes';

let uid = 0;

/**
 * Draws a garment in its colours and pattern, with a fabric that looks real:
 * a lit relief texture per material (rib knit, twill, leather grain…),
 * rounded volume, soft creases and topstitching.
 */
@Component({
  selector: 'app-garment-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 100 100" [attr.aria-label]="label()" role="img">
      <defs>
        @switch (pattern()) {
          @case ('striped') {
            <pattern [attr.id]="ids.pattern" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" [attr.fill]="color()" />
              <rect width="8" height="3" [attr.fill]="second()" />
            </pattern>
          }
          @case ('checked') {
            <pattern [attr.id]="ids.pattern" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" [attr.fill]="color()" />
              <rect width="12" height="4" [attr.fill]="second()" opacity="0.55" />
              <rect width="4" height="12" [attr.fill]="second()" opacity="0.55" />
              <rect x="6" width="0.6" height="12" [attr.fill]="second()" opacity="0.35" />
            </pattern>
          }
          @case ('dotted') {
            <pattern [attr.id]="ids.pattern" width="9" height="9" patternUnits="userSpaceOnUse">
              <rect width="9" height="9" [attr.fill]="color()" />
              <circle cx="4.5" cy="4.5" r="1.5" [attr.fill]="second()" />
            </pattern>
          }
          @case ('floral') {
            <pattern [attr.id]="ids.pattern" width="16" height="16" patternUnits="userSpaceOnUse">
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
              <path
                d="M9 7 q2 1 1 3"
                [attr.stroke]="second()"
                stroke-width="0.6"
                fill="none"
                opacity="0.6"
              />
            </pattern>
          }
          @case ('printed') {
            <pattern [attr.id]="ids.pattern" width="20" height="20" patternUnits="userSpaceOnUse">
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
              [attr.id]="ids.pattern"
              width="3"
              height="3"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-35)"
            >
              <rect width="3" height="3" [attr.fill]="color()" />
              <rect width="1" height="3" [attr.fill]="denimLine()" opacity="0.7" />
            </pattern>
          }
        }

        <!-- Fabric relief: noise turned into a lit surface, multiplied onto the colour. -->
        @switch (material()) {
          @case ('knit') {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="4.2 0.35"
                numOctaves="1"
                seed="4"
                result="n"
              />
              <feDiffuseLighting
                in="n"
                surfaceScale="0.55"
                diffuseConstant="1.15"
                lighting-color="#fff"
                result="l"
              >
                <feDistantLight azimuth="235" elevation="58" />
              </feDiffuseLighting>
              <feComposite
                in="SourceGraphic"
                in2="l"
                operator="arithmetic"
                k1="1.14"
                k2="0"
                k3="0"
                k4="0"
                result="lit"
              />
              <feComposite in="lit" in2="SourceAlpha" operator="in" />
            </filter>
          }
          @case ('denim') {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="5 2"
                numOctaves="2"
                seed="8"
                result="n"
              />
              <feDiffuseLighting
                in="n"
                surfaceScale="0.55"
                diffuseConstant="1.12"
                lighting-color="#fff"
                result="l"
              >
                <feDistantLight azimuth="225" elevation="60" />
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
            </filter>
          }
          @case ('leather') {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="3"
                numOctaves="2"
                seed="2"
                result="grain"
              />
              <feDiffuseLighting
                in="grain"
                surfaceScale="0.2"
                diffuseConstant="1.08"
                lighting-color="#fff"
                result="l"
              >
                <feDistantLight azimuth="235" elevation="62" />
              </feDiffuseLighting>
              <feComposite
                in="SourceGraphic"
                in2="l"
                operator="arithmetic"
                k1="1.08"
                k2="0"
                k3="0"
                k4="0"
                result="lit"
              />
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.04"
                numOctaves="1"
                seed="5"
                result="smooth"
              />
              <feSpecularLighting
                in="smooth"
                surfaceScale="4"
                specularConstant="0.9"
                specularExponent="22"
                lighting-color="#fff"
                result="spec"
              >
                <feDistantLight azimuth="235" elevation="48" />
              </feSpecularLighting>
              <feComposite in="spec" in2="SourceAlpha" operator="in" result="shine" />
              <feComposite
                in="lit"
                in2="shine"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3="0.45"
                k4="0"
                result="all"
              />
              <feComposite in="all" in2="SourceAlpha" operator="in" />
            </filter>
          }
          @case ('silk') {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.02 0.06"
                numOctaves="2"
                seed="11"
                result="n"
              />
              <feSpecularLighting
                in="n"
                surfaceScale="6"
                specularConstant="0.7"
                specularExponent="14"
                lighting-color="#fff"
                result="spec"
              >
                <feDistantLight azimuth="250" elevation="40" />
              </feSpecularLighting>
              <feComposite in="spec" in2="SourceAlpha" operator="in" result="shine" />
              <feComposite
                in="SourceGraphic"
                in2="shine"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3="0.35"
                k4="0"
                result="all"
              />
              <feComposite in="all" in2="SourceAlpha" operator="in" />
            </filter>
          }
          @case ('wool') {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="3.2"
                numOctaves="2"
                seed="6"
                result="n"
              />
              <feDiffuseLighting
                in="n"
                surfaceScale="0.4"
                diffuseConstant="1.1"
                lighting-color="#fff"
                result="l"
              >
                <feDistantLight azimuth="235" elevation="60" />
              </feDiffuseLighting>
              <feComposite
                in="SourceGraphic"
                in2="l"
                operator="arithmetic"
                k1="1.1"
                k2="0"
                k3="0"
                k4="0"
                result="lit"
              />
              <feComposite in="lit" in2="SourceAlpha" operator="in" />
            </filter>
          }
          @case ('technical') {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.05 0.03"
                numOctaves="1"
                seed="9"
                result="n"
              />
              <feSpecularLighting
                in="n"
                surfaceScale="3"
                specularConstant="0.55"
                specularExponent="18"
                lighting-color="#fff"
                result="spec"
              >
                <feDistantLight azimuth="235" elevation="50" />
              </feSpecularLighting>
              <feComposite in="spec" in2="SourceAlpha" operator="in" result="shine" />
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
            </filter>
          }
          @default {
            <filter
              [attr.id]="ids.fabric"
              x="0"
              y="0"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              color-interpolation-filters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="4.5"
                numOctaves="1"
                seed="3"
                result="n"
              />
              <feDiffuseLighting
                in="n"
                surfaceScale="0.3"
                diffuseConstant="1.1"
                lighting-color="#fff"
                result="l"
              >
                <feDistantLight azimuth="235" elevation="60" />
              </feDiffuseLighting>
              <feComposite
                in="SourceGraphic"
                in2="l"
                operator="arithmetic"
                k1="1.1"
                k2="0"
                k3="0"
                k4="0"
                result="lit"
              />
              <feComposite in="lit" in2="SourceAlpha" operator="in" />
            </filter>
          }
        }

        <!-- Volume: the garment rounds away at the sides and catches light at the top. -->
        <linearGradient [attr.id]="ids.round" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity="0.26" />
          <stop offset="0.22" stop-color="#000" stop-opacity="0.02" />
          <stop offset="0.45" stop-color="#fff" stop-opacity="0.12" />
          <stop offset="0.7" stop-color="#000" stop-opacity="0.02" />
          <stop offset="1" stop-color="#000" stop-opacity="0.3" />
        </linearGradient>
        <linearGradient [attr.id]="ids.light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.14" />
          <stop offset="0.55" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#000" stop-opacity="0.16" />
        </linearGradient>
        <filter [attr.id]="ids.soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.9" />
        </filter>
        <clipPath [attr.id]="ids.clip">
          @for (d of shape().body; track $index) {
            <path [attr.d]="d" />
          }
        </clipPath>
      </defs>

      <g>
        <!-- Fabric -->
        <g [attr.filter]="'url(#' + ids.fabric + ')'">
          @for (d of shape().body; track $index) {
            <path [attr.d]="d" [attr.fill]="fill()" />
          }
        </g>
        <g [attr.clip-path]="'url(#' + ids.clip + ')'">
          @for (d of shape().body; track $index) {
            <path [attr.d]="d" [attr.fill]="'url(#' + ids.round + ')'" />
            <path [attr.d]="d" [attr.fill]="'url(#' + ids.light + ')'" />
          }
          <!-- Creases -->
          <g [attr.filter]="'url(#' + ids.soft + ')'" fill="none" stroke-linecap="round">
            @for (d of folds(); track $index) {
              <path [attr.d]="d" stroke="#000" stroke-opacity="0.26" stroke-width="2.4" />
              <path
                [attr.d]="d"
                stroke="#fff"
                stroke-opacity="0.3"
                stroke-width="1.4"
                transform="translate(-0.9 -0.7)"
              />
            }
          </g>
        </g>

        <!-- Trims: soles, cuffs, buckles -->
        @for (d of shape().trim ?? []; track $index) {
          <path
            [attr.d]="d"
            [attr.fill]="trim()"
            [attr.stroke]="outline()"
            stroke-width="0.6"
            stroke-opacity="0.6"
          />
          <path [attr.d]="d" [attr.fill]="'url(#' + ids.light + ')'" />
        }

        <!-- Construction details -->
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          @for (d of shape().lines ?? []; track $index) {
            <path [attr.d]="d" stroke-width="0.8" [attr.stroke]="detail()" stroke-opacity="0.75" />
          }
          @for (d of stitches(); track $index) {
            <path
              [attr.d]="d"
              stroke-width="0.45"
              stroke-dasharray="1.1 0.9"
              [attr.stroke]="stitch()"
            />
          }
        </g>
        @for (c of shape().dots ?? []; track $index) {
          <circle [attr.cx]="c[0]" [attr.cy]="c[1]" [attr.r]="c[2]" [attr.fill]="button()" />
          <circle
            [attr.cx]="c[0] - c[2] * 0.3"
            [attr.cy]="c[1] - c[2] * 0.3"
            [attr.r]="c[2] * 0.35"
            fill="#fff"
            opacity="0.35"
          />
        }

        <!-- Soft outline -->
        @for (d of shape().body; track $index) {
          <path
            [attr.d]="d"
            fill="none"
            [attr.stroke]="outline()"
            stroke-width="0.7"
            stroke-opacity="0.55"
            stroke-linejoin="round"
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
      filter: drop-shadow(0 6px 8px rgb(0 0 0 / 0.14)) drop-shadow(0 1px 2px rgb(0 0 0 / 0.12));
    }
  `,
})
export class GarmentArt {
  readonly category = input.required<string>();
  readonly color = input('#9e9e9e');
  readonly secondary = input<string | null | undefined>(null);
  readonly pattern = input<string>('solid');
  readonly label = input<string>('');

  private readonly n = ++uid;
  protected readonly ids = {
    pattern: `gp-${this.n}`,
    fabric: `gf-${this.n}`,
    round: `gr-${this.n}`,
    light: `gl-${this.n}`,
    soft: `gs-${this.n}`,
    clip: `gc-${this.n}`,
  };

  protected readonly shape = computed(() => SHAPES[this.category()] ?? SHAPES['tshirt']);
  protected readonly material = computed<Material>(() => MATERIALS[this.category()] ?? 'cotton');
  protected readonly folds = computed(() => FOLDS[this.category()] ?? []);
  protected readonly stitches = computed(() => STITCHES[this.category()] ?? []);
  protected readonly second = computed(() => this.secondary() || contrastFor(this.color()));
  protected readonly fill = computed(() =>
    this.pattern() === 'solid' ? this.color() : `url(#${this.ids.pattern})`,
  );
  protected readonly outline = computed(() => shade(this.color(), 0.5));
  protected readonly detail = computed(() => shade(this.color(), 0.35));
  protected readonly stitch = computed(() =>
    this.material() === 'denim' ? '#d6a24e' : shade(this.color(), this.isDark() ? -0.35 : 0.3),
  );
  protected readonly button = computed(() => shade(this.color(), this.isDark() ? -0.45 : 0.35));
  protected readonly trim = computed(() => {
    const cat = this.category();
    // Soles and similar trims look right in a neutral, the rest in a darker tone.
    if (cat === 'sneakers') return '#f2efe9';
    if (['shoes', 'loafers', 'boots', 'heels', 'sandals'].includes(cat))
      return shade(this.color(), 0.55);
    if (cat === 'belt') return '#c9a227';
    return this.secondary() || shade(this.color(), 0.15);
  });
  protected readonly denimLine = computed(() => shade(this.color(), -0.22));
  private readonly isDark = computed(() => {
    const hex = this.color().replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return 0.299 * r + 0.587 * g + 0.114 * b < 110;
  });
}
