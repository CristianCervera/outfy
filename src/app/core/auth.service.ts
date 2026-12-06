import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API } from './api';
import { Session, User } from './models';

const TOKEN_KEY = 'outfy.token';
const USER_KEY = 'outfy.user';

function readUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(readToken());
  private readonly _user = signal<User | null>(null);

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  /** Loads the current user if a token was stored. Called once at startup. */
  async restore(): Promise<void> {
    if (!this._token()) return;
    try {
      this.setUser(await firstValueFrom(this.http.get<User>(`${API}/auth/me`)));
    } catch (error) {
      // Offline (status 0) or the server is waking up: keep the session with the
      // last known user so the installed app still opens. Only an explicit
      // rejection of the token signs the user out.
      const offline =
        error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500);
      const cached = readUser();
      if (offline && cached) this._user.set(cached);
      else this.clear();
    }
  }

  private setUser(user: User) {
    this._user.set(user);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      /* storage unavailable */
    }
  }

  async login(email: string, password: string) {
    this.start(
      await firstValueFrom(this.http.post<Session>(`${API}/auth/login`, { email, password })),
    );
  }

  async register(
    name: string,
    email: string,
    password: string,
    fashionPreference?: 'women' | 'men' | 'any',
  ) {
    this.start(
      await firstValueFrom(
        this.http.post<Session>(`${API}/auth/register`, {
          name,
          email,
          password,
          fashionPreference,
        }),
      ),
    );
  }

  async updateProfile(
    changes: Partial<
      Pick<
        User,
        'name' | 'city' | 'latitude' | 'longitude' | 'preferredStyles' | 'fashionPreference'
      >
    >,
  ) {
    this.setUser(await firstValueFrom(this.http.patch<User>(`${API}/auth/me`, changes)));
  }

  changePassword(currentPassword: string, newPassword: string) {
    return firstValueFrom(
      this.http.post<void>(`${API}/auth/me/password`, { currentPassword, newPassword }),
    );
  }

  logout() {
    this.clear();
    void this.router.navigateByUrl('/login');
  }

  /** Default landing page for the signed-in role. */
  home(): string {
    return this.isAdmin() ? '/admin' : '/hoy';
  }

  clear() {
    this._token.set(null);
    this._user.set(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      /* storage unavailable */
    }
  }

  private start(session: Session) {
    this._token.set(session.accessToken);
    this.setUser(session.user);
    try {
      localStorage.setItem(TOKEN_KEY, session.accessToken);
    } catch {
      /* storage unavailable: the session lasts until the tab closes */
    }
  }
}
