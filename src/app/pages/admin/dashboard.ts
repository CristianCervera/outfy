import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AdminApi } from '../../core/data.service';
import { ACTION_LABELS } from '../../core/labels';
import { ActivityLog, AdminStats } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Panel de administración</h1>
          <p>Resumen de los usuarios y el uso de Outfy</p>
        </div>
        <a class="btn primary" routerLink="/admin/usuarios"
          ><app-icon name="users" />Gestionar usuarios</a
        >
      </header>

      @if (stats(); as s) {
        <div class="tiles">
          <div class="tile card">
            <span class="label">Usuarios</span><strong>{{ s.users }}</strong
            ><small>{{ s.admins }} administradores</small>
          </div>
          <div class="tile card">
            <span class="label">Activos</span><strong>{{ s.active }}</strong
            ><small>{{ s.inactive }} desactivados</small>
          </div>
          <div class="tile card">
            <span class="label">Nuevos (30 días)</span><strong>{{ s.newUsersLast30Days }}</strong
            ><small>{{ s.activeLast30Days }} han entrado en 30 días</small>
          </div>
          <div class="tile card">
            <span class="label">Prendas</span><strong>{{ s.garments }}</strong
            ><small>{{ s.outfits }} outfits guardados</small>
          </div>
        </div>

        <section class="card stack">
          <h2>Altas diarias · últimos 30 días</h2>
          <div
            class="chart"
            role="img"
            [attr.aria-label]="'Altas por día, total ' + s.newUsersLast30Days"
          >
            @for (d of days(); track d.day) {
              <div
                class="col"
                [title]="
                  (d.day | date: 'd MMM' : undefined : 'es') +
                  ': ' +
                  d.count +
                  (d.count === 1 ? ' alta' : ' altas')
                "
              >
                <div class="bar" [style.height.%]="(d.count / maxCount()) * 100"></div>
              </div>
            }
          </div>
          <div class="axis small muted">
            <span>{{ days()[0].day | date: 'd MMM' : undefined : 'es' }}</span
            ><span>Hoy</span>
          </div>
        </section>
      } @else {
        <div class="skeleton" style="height: 300px"></div>
      }

      <section class="card stack">
        <div class="row">
          <h2>Actividad reciente</h2>
          <span class="spacer"></span
          ><a routerLink="/admin/actividad" class="btn sm ghost">Ver todo</a>
        </div>
        <ul class="feed">
          @for (a of activity(); track a.id) {
            <li>
              <span class="badge">{{ actionLabels[a.action] ?? a.action }}</span>
              <span class="who">{{ a.userLabel }}</span>
              <span class="muted small details">{{ a.details }}</span>
              <time class="muted small">{{
                a.createdAt | date: 'd MMM, HH:mm' : undefined : 'es'
              }}</time>
            </li>
          } @empty {
            <li class="muted">Sin actividad todavía.</li>
          }
        </ul>
      </section>
    </div>
  `,
  styles: `
    .tiles {
      display: grid;
      gap: 14px;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    }
    .tile {
      display: grid;
      gap: 2px;
    }
    .tile strong {
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: -0.03em;
    }
    .tile small {
      color: var(--ink-2);
    }
    .chart {
      display: flex;
      align-items: flex-end;
      gap: 2px;
      height: 160px;
      border-bottom: 1px solid var(--line);
    }
    .col {
      flex: 1;
      height: 100%;
      display: flex;
      align-items: flex-end;
      cursor: default;
    }
    .col:hover {
      background: var(--surface-2);
    }
    .bar {
      width: 100%;
      background: var(--accent);
      border-radius: 4px 4px 0 0;
      min-height: 0;
    }
    .axis {
      display: flex;
      justify-content: space-between;
    }
    .feed {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
    }
    .feed li {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 4px 10px;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid var(--line);
    }
    .feed li:last-child {
      border-bottom: 0;
    }
    .who {
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .details {
      grid-column: 1 / -1;
    }
    @media (min-width: 700px) {
      .feed li {
        grid-template-columns: 150px 220px 1fr auto;
      }
      .details {
        grid-column: auto;
      }
    }
  `,
})
export class AdminDashboardPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly actionLabels = ACTION_LABELS;
  protected readonly stats = signal<AdminStats | null>(null);
  protected readonly activity = signal<ActivityLog[]>([]);

  /** One entry per day for the last 30 days, zero-filled. */
  protected readonly days = computed(() => {
    const byDay = new Map((this.stats()?.signups ?? []).map((s) => [s.day, s.count]));
    const out: { day: string; count: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      out.push({ day: key, count: byDay.get(key) ?? 0 });
    }
    return out;
  });
  protected readonly maxCount = computed(() => Math.max(1, ...this.days().map((d) => d.count)));

  constructor() {
    Promise.all([this.api.stats(), this.api.activity({ limit: 10 })])
      .then(([s, a]) => {
        this.stats.set(s);
        this.activity.set(a);
      })
      .catch((e) => this.toast.error(errorMessage(e)));
  }
}
