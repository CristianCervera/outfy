import { ChangeDetectionStrategy, Component } from '@angular/core';
import { lang, LANGS, setLang, TranslatePipe } from '../core/i18n/i18n';

/** "ES | EN" segmented control. Switching reloads the app in the new language. */
@Component({
  selector: 'app-lang-switch',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toggle" role="group" [attr.aria-label]="'common.language' | t">
      @for (l of langs; track l.code) {
        <button
          type="button"
          [class.on]="lang() === l.code"
          [attr.aria-pressed]="lang() === l.code"
          [attr.lang]="l.code"
          [title]="l.label"
          (click)="setLang(l.code)"
        >
          {{ l.code.toUpperCase() }}
        </button>
      }
    </div>
  `,
  styles: `
    .toggle {
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: var(--surface-2);
    }
    button {
      font: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      border: 0;
      background: transparent;
      color: var(--ink-2);
      padding: 6px 11px;
      border-radius: 999px;
      cursor: pointer;
    }
    button.on {
      background: var(--surface);
      color: var(--ink);
      box-shadow: var(--shadow);
    }
  `,
})
export class LangSwitch {
  protected readonly lang = lang;
  protected readonly langs = LANGS;
  protected readonly setLang = setLang;
}
