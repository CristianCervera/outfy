import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/auth.interceptor';
import { AuthService } from '../core/auth.service';
import { TranslatePipe } from '../core/i18n/i18n';
import { FashionPreference, OutfitSource } from '../core/models';
import { ToastService } from '../core/toast.service';
import { Icon } from './icon';

/**
 * Explains that the suggestions use garments from shops (all of them, or to
 * complete the wardrobe) and asks once whose clothes to suggest.
 */
@Component({
  selector: 'app-inspiration-note',
  imports: [RouterLink, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (source() !== 'wardrobe') {
      <aside class="note card flat">
        <span class="icon"><app-icon name="sparkles" /></span>
        <div class="text">
          <strong>{{
            (source() === 'inspiration' ? 'shops.emptyTitle' : 'shops.mixedTitle') | t
          }}</strong>
          <p class="small muted">
            {{ (source() === 'inspiration' ? 'shops.emptyText' : 'shops.mixedText') | t }}
          </p>
          @if (!preference()) {
            <div class="prefs">
              <span class="small">{{ 'shops.whoFor' | t }}</span>
              <button class="chip" (click)="choose('women')" [disabled]="saving()">
                {{ 'shops.women' | t }}
              </button>
              <button class="chip" (click)="choose('men')" [disabled]="saving()">
                {{ 'shops.men' | t }}
              </button>
              <button class="chip" (click)="choose('any')" [disabled]="saving()">
                {{ 'shops.any' | t }}
              </button>
            </div>
          }
        </div>
        <a class="btn sm primary" routerLink="/armario/nueva"
          ><app-icon name="camera" />{{ 'shops.addMine' | t }}</a
        >
      </aside>
    }
  `,
  styles: `
    .note {
      display: flex;
      gap: 14px;
      align-items: center;
      flex-wrap: wrap;
      padding: 14px 16px;
    }
    .icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--accent-soft);
      color: var(--accent);
      flex-shrink: 0;
    }
    .text {
      flex: 1;
      min-width: 220px;
      display: grid;
      gap: 4px;
    }
    .prefs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      margin-top: 4px;
    }
  `,
})
export class InspirationNote {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly source = input.required<OutfitSource>();
  readonly preference = input<FashionPreference | null>(null);
  /** Emitted after the preference is saved, so the page can reload its suggestions. */
  readonly preferenceChange = output<FashionPreference>();
  protected readonly saving = signal(false);

  async choose(value: FashionPreference) {
    this.saving.set(true);
    try {
      await this.auth.updateProfile({ fashionPreference: value });
      this.preferenceChange.emit(value);
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
}
