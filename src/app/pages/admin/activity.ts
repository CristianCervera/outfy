import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AdminApi } from '../../core/data.service';
import { ACTION_LABELS } from '../../core/labels';
import { ActivityLog } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

const PAGE = 50;

@Component({
  selector: 'app-admin-activity',
  imports: [DatePipe, FormsModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Registro de actividad</h1>
          <p>Altas, accesos y cambios realizados en la aplicación</p>
        </div>
      </header>

      <div class="row">
        <select class="input auto" [(ngModel)]="action" (ngModelChange)="reload()">
          <option value="">Todas las acciones</option>
          @for (a of actions; track a[0]) {
            <option [value]="a[0]">{{ a[1] }}</option>
          }
        </select>
        @if (userId()) {
          <a class="chip on" routerLink="/admin/actividad"
            >Filtrando por un usuario <app-icon name="x"
          /></a>
        }
      </div>

      <section class="card">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              @for (a of logs(); track a.id) {
                <tr>
                  <td class="small nowrap">
                    {{ a.createdAt | date: 'd MMM yyyy, HH:mm:ss' : undefined : 'es' }}
                  </td>
                  <td>{{ a.userLabel }}</td>
                  <td>
                    <span class="badge">{{ labels[a.action] ?? a.action }}</span>
                  </td>
                  <td class="small muted">{{ a.details }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="muted">
                    {{ loading() ? 'Cargando…' : 'Sin registros.' }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
      @if (hasMore()) {
        <button class="btn ghost" (click)="more()" [disabled]="loading()">Cargar más</button>
      }
    </div>
  `,
  styles: `
    .auto {
      width: auto;
    }
    .nowrap {
      white-space: nowrap;
    }
  `,
})
export class AdminActivityPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  readonly userId = input<string>();
  protected readonly labels = ACTION_LABELS;
  protected readonly actions = Object.entries(ACTION_LABELS);
  protected action = '';
  protected readonly logs = signal<ActivityLog[]>([]);
  protected readonly loading = signal(false);
  protected readonly hasMore = signal(false);

  constructor() {
    queueMicrotask(() => void this.reload());
  }

  reload() {
    this.logs.set([]);
    void this.fetch();
  }

  more() {
    void this.fetch(this.logs().at(-1)?.createdAt);
  }

  private async fetch(before?: string) {
    this.loading.set(true);
    try {
      const page = await this.api.activity({
        userId: this.userId(),
        action: this.action || undefined,
        limit: PAGE,
        before,
      });
      this.logs.update((l) => [...l, ...page]);
      this.hasMore.set(page.length === PAGE);
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
}
