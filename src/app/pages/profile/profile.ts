import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { errorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { CatalogService, OutfitsApi } from '../../core/data.service';
import { STYLE_LABELS } from '../../core/labels';
import { Place } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, FormsModule, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page narrow">
      <header class="page-head">
        <div>
          <h1>Mi perfil</h1>
          <p>Miembro desde {{ auth.user()?.createdAt | date: 'MMMM yyyy' : undefined : 'es' }}</p>
        </div>
        <button class="btn ghost" (click)="auth.logout()">
          <app-icon name="logout" />Cerrar sesión
        </button>
      </header>

      <section class="card stack">
        <h2>Datos personales</h2>
        <label class="field">
          <span>Nombre</span>
          <input class="input" [(ngModel)]="name" maxlength="120" />
        </label>
        <label class="field">
          <span>Email</span>
          <input class="input" [value]="auth.user()?.email" disabled />
        </label>
        <div>
          <p class="label">Estilos favoritos</p>
          <p class="muted small">Los usamos cuando no eliges un estilo concreto.</p>
          <div class="chips" style="margin-top: 8px">
            @for (s of catalog.catalog()?.styles ?? []; track s) {
              <button class="chip" [class.on]="styles().includes(s)" (click)="toggleStyle(s)">
                {{ styleLabels[s] }}
              </button>
            }
          </div>
        </div>
        <button class="btn primary" (click)="saveProfile()" [disabled]="saving()">Guardar</button>
      </section>

      <section class="card stack">
        <h2>Ubicación para el tiempo</h2>
        <p class="muted small">
          @if (auth.user()?.latitude != null) {
            Ahora: <strong>{{ auth.user()?.city ?? 'Ubicación guardada' }}</strong>
          } @else {
            Aún no has indicado tu ubicación: las recomendaciones usarán solo la temporada.
          }
        </p>
        <div class="row">
          <input
            class="input grow"
            [(ngModel)]="query"
            placeholder="Busca tu ciudad"
            (keyup.enter)="search()"
          />
          <button class="btn dark" (click)="search()" [disabled]="searching()">
            <app-icon name="search" />Buscar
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
            <app-icon name="pin" />Usar mi ubicación actual
          </button>
          @if (auth.user()?.latitude != null) {
            <button class="btn ghost" (click)="clearLocation()">Quitar ubicación</button>
          }
        </div>
      </section>

      <section class="card stack">
        <h2>Cambiar contraseña</h2>
        <div class="form-grid">
          <label class="field"
            ><span>Contraseña actual</span
            ><input
              class="input"
              type="password"
              [(ngModel)]="currentPassword"
              autocomplete="current-password"
          /></label>
          <label class="field"
            ><span>Nueva contraseña</span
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
          Cambiar contraseña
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
  protected readonly styleLabels = STYLE_LABELS;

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

  toggleStyle(s: string) {
    this.styles.update((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));
  }

  async saveProfile() {
    this.saving.set(true);
    try {
      await this.auth.updateProfile({ name: this.name.trim(), preferredStyles: this.styles() });
      this.toast.success('Perfil actualizado');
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
      if (!this.places().length) this.toast.show('No hemos encontrado esa ciudad');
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
      this.toast.success(`Ubicación guardada: ${p.name}`);
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  locate() {
    navigator.geolocation?.getCurrentPosition(
      (pos) =>
        void this.auth
          .updateProfile({
            city: 'Mi ubicación',
            latitude: Math.round(pos.coords.latitude * 1000) / 1000,
            longitude: Math.round(pos.coords.longitude * 1000) / 1000,
          })
          .then(() => this.toast.success('Ubicación guardada'))
          .catch((e) => this.toast.error(errorMessage(e))),
      () => this.toast.error('No se ha podido obtener tu ubicación'),
    );
  }

  async clearLocation() {
    await this.auth.updateProfile({ city: null, latitude: null, longitude: null });
    this.toast.success('Ubicación eliminada');
  }

  async changePassword() {
    try {
      await this.auth.changePassword(this.currentPassword, this.newPassword);
      this.currentPassword = '';
      this.newPassword = '';
      this.toast.success('Contraseña cambiada');
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
