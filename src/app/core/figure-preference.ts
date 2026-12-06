import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import type { FigureKind } from './figure';

const KEY = 'outfy.figure';

function readLocal(): FigureKind {
  try {
    return localStorage.getItem(KEY) === 'male' ? 'male' : 'female';
  } catch {
    return 'female';
  }
}

/**
 * Which mannequin wears the outfits: the user's sex from the profile
 * (women's / men's clothes). Users who haven't chosen, or chose "no
 * preference", can switch it on the figure; that choice stays on the device.
 */
@Injectable({ providedIn: 'root' })
export class FigurePreference {
  private readonly auth = inject(AuthService);
  private readonly local = signal<FigureKind>(readLocal());

  private readonly fromProfile = computed<FigureKind | null>(() => {
    const pref = this.auth.user()?.fashionPreference;
    return pref === 'women' ? 'female' : pref === 'men' ? 'male' : null;
  });

  readonly kind = computed<FigureKind>(() => this.fromProfile() ?? this.local());
  /** The switch only makes sense when the profile doesn't decide. */
  readonly switchable = computed(() => !this.fromProfile());

  set(kind: FigureKind) {
    this.local.set(kind);
    try {
      localStorage.setItem(KEY, kind);
    } catch {
      /* ignore */
    }
  }
}
