import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { errorMessage } from '../core/auth.interceptor';
import { GarmentsApi } from '../core/data.service';
import { t, TranslatePipe } from '../core/i18n/i18n';
import { Garment } from '../core/models';
import { shopLinks } from '../core/shops';
import { ToastService } from '../core/toast.service';
import { Icon } from './icon';

/** For a suggested garment: where to buy it, or "I already have one like this". */
@Component({
  selector: 'app-shop-links',
  imports: [Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="links">
      @for (l of links(); track l.shop) {
        <a
          class="shop"
          [href]="l.url"
          target="_blank"
          rel="noopener noreferrer"
          [title]="'shops.searchIn' | t: { shop: l.shop }"
        >
          {{ l.shop }}<app-icon name="next" />
        </a>
      }
      @if (allowAdd()) {
        @if (added()) {
          <span class="added"><app-icon name="check" />{{ 'shops.added' | t }}</span>
        } @else {
          <button class="add" (click)="add()" [disabled]="adding()">
            <app-icon name="plus" />{{ 'shops.haveIt' | t }}
          </button>
        }
      }
    </div>
  `,
  styles: `
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .shop,
    .add,
    .added {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font: inherit;
      font-size: 0.75rem;
      font-weight: 650;
      padding: 4px 8px 4px 10px;
      border-radius: 999px;
      text-decoration: none;
      color: var(--ink);
      background: var(--surface-2);
      border: 0;
      cursor: pointer;
    }
    .shop app-icon,
    .add app-icon,
    .added app-icon {
      width: 14px;
      height: 14px;
    }
    .add {
      color: var(--accent);
      padding-left: 8px;
    }
    .added {
      color: var(--ok);
      background: var(--ok-soft);
      cursor: default;
    }
  `,
})
export class ShopLinks {
  private readonly api = inject(GarmentsApi);
  private readonly toast = inject(ToastService);
  readonly garment = input.required<Garment>();
  readonly allowAdd = input(true);
  /** Emitted with the new wardrobe garment after "I have one like this". */
  readonly addedToWardrobe = output<Garment>();

  protected readonly links = computed(() =>
    shopLinks(this.garment().shopQuery ?? this.garment().name),
  );
  protected readonly adding = signal(false);
  protected readonly added = signal(false);

  async add() {
    this.adding.set(true);
    try {
      const created = await this.api.fromInspiration(this.garment().id);
      this.added.set(true);
      this.toast.success(t('shops.addedToast', { name: created.name }));
      this.addedToWardrobe.emit(created);
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.adding.set(false);
    }
  }
}
