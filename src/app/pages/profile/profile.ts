import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { errorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { CatalogService, OutfitsApi } from '../../core/data.service';
import { styleLabel } from '../../core/labels';
import { t, TranslatePipe } from '../../core/i18n/i18n';
import { LangSwitch } from '../../shared/lang-switch';
import { InstallCard } from '../../shared/install-card';
import { Place } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, FormsModule, Icon, TranslatePipe, LangSwitch, InstallCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page narrow">
      <header class="page-head">
        <div>
          <h1>{{ 'profile.title' | t }}</h1>
          <p>
            {{
              'profile.memberSince'
                | t: { date: (auth.user()?.createdAt | date: ('profile.monthFormat' | t)) }
            }}
          </p>
        </div>
        <button class="btn ghost" (click)="auth.logout()">
          <app-icon name="logout" />{{ 'profile.logout' | t }}
        </button>
      </header>

      <section class="card stack">
        <h2>{{ 'profile.personal' | t }}</h2>
        <label class="field">
          <span>{{ 'profile.name' | t }}</span>
          <input class="input" [(ngModel)]="name" maxlength="120" />
        </label>
        <label class="field">
          <span>{{ 'profile.email' | t }}</span>
          <input class="input" [value]="auth.user()?.email" disabled />
        </label>
        <div>
          <p class="label">{{ 'profile.favStyles' | t }}</p>
          <p class="muted small">{{ 'profile.favStylesHint' | t }}</p>
          <div class="chips" style="margin-top: 8px">
            @for (s of catalog.catalog()?.styles ?? []; track s) {
              <button class="chip" [class.on]="styles().includes(s)" (click)="toggleStyle(s)">
                {{ styleLabel(s) }}
              </button>
            }
          </div>
        </div>
        <button class="btn primary" (click)="saveProfile()" [disabled]="saving()">
          {{ 'profile.save' | t }}
        </button>
      </section>

      <section class="card stack">
        <h2>{{ 'profile.language' | t }}</h2>
        <p class="muted small">{{ 'profile.languageHint' | t }}</p>
        <div><app-lang-switch /></div>
      </section>

      <section class="card stack">
        <h2>{{ 'shops.preference' | t }}</h2>
        <p class="muted small">{{ 'shops.preferenceHint' | t }}</p>
        <div class="chips">
          @for (p of fashionOptions; track p) {
            <button
              class="chip"
              [class.on]="auth.user()?.fashionPreference === p"
              (click)="setFashion(p)"
            >
              {{ 'shops.' + p | t }}
            </button>
          }
        </div>
      </section>

      <app-install-card />

      <section class="card stack">
        <h2>{{ 'profile.location' | t }}</h2>
        <p class="muted small">
          @if (auth.user()?.latitude != null) {
            {{ 'profile.now' | t }}
            <strong>{{ auth.user()?.city ?? ('profile.savedLocation' | t) }}</strong>
          } @else {
            {{ 'profile.noLocation' | t }}
          }
        </p>
        <div class="row">
          <input
            class="input grow"
            [(ngModel)]="query"
            [placeholder]="'profile.searchCity' | t"
            (keyup.enter)="search()"
          />
          <button class="btn dark" (click)="search()" [disabled]="searching()">
            <app-icon name="search" />{{ 'profile.search' | t }}
          </button>
        </div>
        @if (places().length) {
          <ul class="places">
            @for (p of places(); track $index) {
              <li>
                <button (click)="choose(p)">
                  <app-icon name="pin" /><span
                    ><strong>{{ p.name }}</strong>
                    <small class="muted">{{ placeLabel(p) }}</small></span
                  >
                </button>
              </li>
            }
          </ul>
        }
        <div class="row">
          <button class="btn ghost" (click)="locate()">
            <app-icon name="pin" />{{ 'profile.useCurrent' | t }}
          </button>
          @if (auth.user()?.latitude != null) {
            <button class="btn ghost" (click)="clearLocation()">
              {{ 'profile.removeLocation' | t }}
            </button>
          }
        </div>
      </section>

      <section class="card stack">
        <h2>{{ 'profile.password' | t }}</h2>
        <div class="form-grid">
          <label class="field"
            ><span>{{ 'profile.currentPassword' | t }}</span
            ><input
              class="input"
              type="password"
              [(ngModel)]="currentPassword"
              autocomplete="current-password"
          /></label>
          <label class="field"
            ><span>{{ 'profile.newPassword' | t }}</span
            ><input
              class="input"
              type="password"
              [(ngModel)]="newPassword"
              autocomplete="new-password"
          /></label>
        </div>
        <button
          class="btn dark"
          (click)="changePassword()"
          [disabled]="!currentPassword || newPassword.length < 8"
        >
          {{ 'profile.changePassword' | t }}
        </button>
      </section>
    </div>
  `,
  styles: `
    .narrow {
      max-width: 760px;
    }
    .grow {
      flex: 1;
      min-width: 0;
    }
    .row {
      flex-wrap: nowrap;
    }
    .row:has(.btn.ghost) {
      flex-wrap: wrap;
    }
    .places {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 4px;
    }
    .places button {
      width: 100%;
      display: flex;
      gap: 10px;
      align-items: center;
      text-align: left;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--surface);
      font: inherit;
      color: var(--ink);
      cursor: pointer;
    }
    .places button:hover {
      background: var(--surface-2);
    }
  `,
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);
  protected readonly catalog = inject(CatalogService);
  private readonly api = inject(OutfitsApi);
  private readonly toast = inject(ToastService);
  protected readonly styleLabel = styleLabel;

  protected name = this.auth.user()?.name ?? '';
  protected readonly styles = signal<string[]>(this.auth.user()?.preferredStyles ?? []);
  protected readonly saving = signal(false);
  protected query = '';
  protected readonly places = signal<Place[]>([]);
  protected readonly searching = signal(false);
  protected currentPassword = '';
  protected newPassword = '';

  placeLabel(p: Place) {
    return [p.region, p.country].filter(Boolean).join(', ');
  }

  protected readonly fashionOptions = ['women', 'men', 'any'] as const;

  async setFashion(value: 'women' | 'men' | 'any') {
    try {
      await this.auth.updateProfile({ fashionPreference: value });
      this.toast.success(t('profile.updated'));
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  toggleStyle(s: string) {
    this.styles.update((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));
  }

  async saveProfile() {
    this.saving.set(true);
    try {
      await this.auth.updateProfile({ name: this.name.trim(), preferredStyles: this.styles() });
      this.toast.success(t('profile.updated'));
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }

  async search() {
    if (this.query.trim().length < 2) return;
    this.searching.set(true);
    try {
      this.places.set(await this.api.places(this.query.trim()));
      if (!this.places().length) this.toast.show(t('profile.cityNotFound'));
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.searching.set(false);
    }
  }

  async choose(p: Place) {
    try {
      await this.auth.updateProfile({ city: p.name, latitude: p.latitude, longitude: p.longitude });
      this.places.set([]);
      this.query = '';
      this.toast.success(t('profile.locationSavedAt', { place: p.name }));
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  locate() {
    navigator.geolocation?.getCurrentPosition(
      (pos) =>
        void this.auth
          .updateProfile({
            city: t('profile.myLocation'),
            latitude: Math.round(pos.coords.latitude * 1000) / 1000,
            longitude: Math.round(pos.coords.longitude * 1000) / 1000,
          })
          .then(() => this.toast.success(t('profile.locationSaved')))
          .catch((e) => this.toast.error(errorMessage(e))),
      () => this.toast.error(t('profile.geoFailed')),
    );
  }

  async clearLocation() {
    await this.auth.updateProfile({ city: null, latitude: null, longitude: null });
    this.toast.success(t('profile.locationRemoved'));
  }

  async changePassword() {
    try {
      await this.auth.changePassword(this.currentPassword, this.newPassword);
      this.currentPassword = '';
      this.newPassword = '';
      this.toast.success(t('profile.passwordChanged'));
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
