import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AdminApi } from '../../core/data.service';
import { ACTIONS, actionLabel } from '../../core/labels';
import { TranslatePipe } from '../../core/i18n/i18n';
import { ActivityLog } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

const PAGE = 50;

@Component({
  selector: 'app-admin-activity',
  imports: [DatePipe, FormsModule, RouterLink, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>{{ 'admin.logTitle' | t }}</h1>
          <p>{{ 'admin.logSubtitle' | t }}</p>
        </div>
      </header>

      <div class="row">
        <select class="input auto" [(ngModel)]="action" (ngModelChange)="reload()">
          <option value="">{{ 'admin.allActions' | t }}</option>
          @for (a of actions; track a) {
            <option [value]="a">{{ actionLabel(a) }}</option>
          }
        </select>
        @if (userId()) {
          <a class="chip on" routerLink="/admin/actividad"
            >{{ 'admin.filteringUser' | t }} <app-icon name="x"
          /></a>
        }
      </div>

      <section class="card">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>{{ 'admin.date' | t }}</th>
                <th>{{ 'admin.user' | t }}</th>
                <th>{{ 'admin.action' | t }}</th>
                <th>{{ 'admin.detail' | t }}</th>
              </tr>
            </thead>
            <tbody>
              @for (a of logs(); track a.id) {
                <tr>
                  <td class="small nowrap">
                    {{ a.createdAt | date: ('admin.longDateTime' | t) }}
                  </td>
                  <td>{{ a.userLabel }}</td>
                  <td>
                    <span class="badge">{{ actionLabel(a.action) }}</span>
                  </td>
                  <td class="small muted">{{ a.details }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="muted">
                    {{ (loading() ? 'common.loading' : 'admin.noLogs') | t }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
      @if (hasMore()) {
        <button class="btn ghost" (click)="more()" [disabled]="loading()">
          {{ 'admin.loadMore' | t }}
        </button>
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
  protected readonly actionLabel = actionLabel;
  protected readonly actions = ACTIONS;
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
