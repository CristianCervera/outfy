import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { t, TranslatePipe } from '../core/i18n/i18n';
import { PwaService } from '../core/pwa.service';
import { ToastService } from '../core/toast.service';
import { Icon } from './icon';
import { Logo } from './logo';

/**
 * Floating glass banners: "a new version is ready" and, once in a while,
 * an invitation to install the app (never when it's already installed).
 */
@Component({
  selector: 'app-banners',
  imports: [Icon, Logo, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pwa.updateReady()) {
      <div class="banner card" role="status">
        <app-icon name="refresh" />
        <span>{{ 'pwa.updateText' | t }}</span>
        <button class="btn sm primary" (click)="pwa.applyUpdate()">
          {{ 'pwa.updateAction' | t }}
        </button>
      </div>
    } @else if (pwa.canInstall() && !pwa.bannerDismissed()) {
      <div class="banner card" role="complementary">
        <app-logo variant="mark" class="mark" />
        <span>{{ 'pwa.bannerText' | t }}</span>
        <button class="btn sm primary" (click)="install()">
          {{ (pwa.canPrompt() ? 'pwa.install' : 'pwa.howTo') | t }}
        </button>
        <button
          class="btn sm icon ghost"
          [attr.aria-label]="'pwa.dismiss' | t"
          (click)="pwa.dismissBanner()"
        >
          <app-icon name="x" />
        </button>
      </div>
    }
  `,
  styles: `
    .banner {
      position: fixed;
      z-index: 40;
      left: 12px;
      right: 12px;
      bottom: calc(92px + env(safe-area-inset-bottom));
      margin: 0 auto;
      max-width: 520px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 10px 10px 14px;
      border-radius: 22px;
      font-weight: 600;
      font-size: 0.9rem;
      animation: rise 0.35s cubic-bezier(0.3, 1.4, 0.5, 1);
    }
    .banner span {
      flex: 1;
    }
    .mark {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
    }
    @media (min-width: 900px) {
      .banner {
        left: auto;
        right: 24px;
        bottom: 24px;
      }
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.98);
      }
    }
  `,
})
export class AppBanners {
  protected readonly pwa = inject(PwaService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  async install() {
    if (this.pwa.canPrompt()) {
      if (await this.pwa.install()) this.toast.success(t('pwa.installedToast'));
    } else {
      // iOS: the steps live in the profile.
      this.pwa.dismissBanner();
      void this.router.navigateByUrl('/perfil');
    }
  }
}
