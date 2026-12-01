import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { t, TranslatePipe } from '../core/i18n/i18n';
import { PwaService } from '../core/pwa.service';
import { ToastService } from '../core/toast.service';
import { Icon } from './icon';
import { Logo } from './logo';

/** Profile card that explains and triggers installing Outfy as an app. */
@Component({
  selector: 'app-install-card',
  imports: [Icon, Logo, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card install">
      <div class="head">
        <app-logo variant="mark" class="mark" />
        <div>
          <h2>{{ (pwa.installed() ? 'pwa.installedTitle' : 'pwa.cardTitle') | t }}</h2>
          <p class="muted small">
            {{ (pwa.installed() ? 'pwa.installedText' : 'pwa.cardText') | t }}
          </p>
        </div>
      </div>
      @if (!pwa.installed()) {
        @if (pwa.canPrompt()) {
          <button class="btn primary" (click)="install()">
            <app-icon name="download" />{{ 'pwa.install' | t }}
          </button>
        } @else if (pwa.ios) {
          <div class="steps">
            <p class="label">{{ 'pwa.iosTitle' | t }}</p>
            <ol>
              <li>
                <span class="n">1</span>{{ 'pwa.iosStep1' | t }}
                <app-icon name="share" class="inline" />
              </li>
              <li><span class="n">2</span>{{ 'pwa.iosStep2' | t }}</li>
              <li><span class="n">3</span>{{ 'pwa.iosStep3' | t }}</li>
            </ol>
          </div>
        } @else {
          <p class="small">{{ 'pwa.otherBrowsers' | t }}</p>
        }
      }
    </section>
  `,
  styles: `
    .install {
      display: grid;
      gap: 14px;
    }
    .head {
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }
    .mark {
      width: 52px;
      height: 52px;
      flex-shrink: 0;
    }
    .head > div {
      display: grid;
      gap: 4px;
    }
    .install > .btn {
      justify-self: start;
    }
    .steps {
      display: grid;
      gap: 8px;
    }
    ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 8px;
    }
    li {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 600;
    }
    .n {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 0.75rem;
      background: var(--accent);
      color: var(--accent-ink);
      flex-shrink: 0;
    }
    .inline {
      color: #2f7cf6;
    }
  `,
})
export class InstallCard {
  protected readonly pwa = inject(PwaService);
  private readonly toast = inject(ToastService);

  async install() {
    if (await this.pwa.install()) this.toast.success(t('pwa.installedToast'));
  }
}
