import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { Icon } from '../shared/icon';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  exact?: boolean;
}

const USER_NAV: NavItem[] = [
  { path: '/hoy', label: 'Hoy', icon: 'sun' },
  { path: '/armario', label: 'Armario', icon: 'hanger' },
  { path: '/outfits/generar', label: 'Generar', icon: 'sparkles' },
  { path: '/outfits', label: 'Outfits', icon: 'layers', exact: true },
  { path: '/perfil', label: 'Perfil', icon: 'user' },
];

const ADMIN_NAV: NavItem[] = [
  { path: '/admin', label: 'Panel', icon: 'dashboard', exact: true },
  { path: '/admin/usuarios', label: 'Usuarios', icon: 'users' },
  { path: '/admin/actividad', label: 'Actividad', icon: 'activity' },
  { path: '/admin/tendencias', label: 'Tendencias', icon: 'trend' },
];

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="sidebar">
      <a class="brand" routerLink="/">out<span>fy</span></a>
      <nav>
        <p class="section">Mi armario</p>
        @for (item of userNav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: !!item.exact }"
          >
            <app-icon [name]="item.icon" />{{ item.label }}
          </a>
        }
        @if (auth.isAdmin()) {
          <p class="section">Administración</p>
          @for (item of adminNav; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: !!item.exact }"
            >
              <app-icon [name]="item.icon" />{{ item.label }}
            </a>
          }
        }
      </nav>
      <div class="me">
        <div class="avatar">{{ initials() }}</div>
        <div class="who">
          <strong>{{ auth.user()?.name }}</strong>
          <span>{{ auth.isAdmin() ? 'Administrador' : 'Usuario' }}</span>
        </div>
        <button class="btn icon ghost" title="Cerrar sesión" (click)="auth.logout()">
          <app-icon name="logout" />
        </button>
      </div>
    </aside>

    <header class="topbar">
      <a class="brand" routerLink="/">out<span>fy</span></a>
      <span class="spacer"></span>
      @if (auth.isAdmin() && !inAdmin()) {
        <a class="btn sm ghost" routerLink="/admin"><app-icon name="shield" />Admin</a>
      }
      <button class="btn icon ghost" title="Cerrar sesión" (click)="auth.logout()">
        <app-icon name="logout" />
      </button>
    </header>

    <main><router-outlet /></main>

    <nav class="tabbar">
      @for (item of mobileNav(); track item.path) {
        <a
          [routerLink]="item.path"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: !!item.exact }"
        >
          <app-icon [name]="item.icon" /><span>{{ item.label }}</span>
        </a>
      }
    </nav>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
    }
    .brand {
      font-weight: 800;
      font-size: 1.5rem;
      letter-spacing: -0.04em;
      color: var(--ink);
      text-decoration: none;
    }
    .brand span {
      color: var(--accent);
    }

    .sidebar {
      display: none;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      padding-top: max(10px, env(safe-area-inset-top));
      background: color-mix(in srgb, var(--bg) 88%, transparent);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--line);
    }
    .tabbar {
      position: fixed;
      z-index: 30;
      bottom: 0;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-around;
      background: var(--surface);
      border-top: 1px solid var(--line);
      padding: 6px 4px calc(6px + env(safe-area-inset-bottom));
    }
    .tabbar a {
      flex: 1;
      display: grid;
      justify-items: center;
      gap: 2px;
      padding: 6px 0;
      color: var(--ink-3);
      text-decoration: none;
      font-size: 0.7rem;
      font-weight: 650;
      border-radius: 12px;
    }
    .tabbar a app-icon {
      width: 24px;
      height: 24px;
    }
    .tabbar a.active {
      color: var(--accent);
    }

    @media (min-width: 900px) {
      :host {
        display: grid;
        grid-template-columns: 250px 1fr;
      }
      .topbar,
      .tabbar {
        display: none;
      }
      .sidebar {
        display: flex;
        flex-direction: column;
        gap: 24px;
        position: sticky;
        top: 0;
        height: 100dvh;
        padding: 26px 18px;
        border-right: 1px solid var(--line);
        background: var(--surface);
      }
      .sidebar .brand {
        padding: 0 10px;
        font-size: 1.8rem;
      }
      nav {
        display: grid;
        gap: 2px;
        align-content: start;
        flex: 1;
        overflow-y: auto;
      }
      .section {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-weight: 700;
        color: var(--ink-3);
        padding: 14px 12px 6px;
      }
      nav a {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 12px;
        color: var(--ink-2);
        text-decoration: none;
        font-weight: 600;
      }
      nav a:hover {
        background: var(--surface-2);
      }
      nav a.active {
        background: var(--accent-soft);
        color: var(--accent);
      }
      .me {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border-radius: 14px;
        background: var(--surface-2);
      }
      .avatar {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--accent);
        color: var(--accent-ink);
        font-weight: 800;
        font-size: 0.85rem;
      }
      .who {
        display: grid;
        flex: 1;
        min-width: 0;
        line-height: 1.25;
      }
      .who strong {
        font-size: 0.9rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .who span {
        font-size: 0.75rem;
        color: var(--ink-3);
      }
    }
  `,
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly userNav = USER_NAV;
  protected readonly adminNav = ADMIN_NAV;
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  protected readonly inAdmin = computed(() => this.url().startsWith('/admin'));
  /** On mobile an admin gets the admin tabs inside /admin, plus a way back to the wardrobe. */
  protected readonly mobileNav = computed(() =>
    this.auth.isAdmin() && this.inAdmin()
      ? [...ADMIN_NAV, { path: '/hoy', label: 'Armario', icon: 'hanger' }]
      : USER_NAV,
  );
  protected readonly initials = computed(() =>
    (this.auth.user()?.name ?? '?')
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join(''),
  );
}
