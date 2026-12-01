import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

/** The event Chromium browsers fire when the app can be installed. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'outfy.install.dismissedAt';
const DISMISS_DAYS = 14;

/**
 * Everything about Outfy as an installed app: the install prompt (Android,
 * desktop Chrome/Edge), manual steps for iPhone/iPad Safari, whether it is
 * already running installed, and new versions published by the service worker.
 */
@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly updates = inject(SwUpdate);
  private deferred: BeforeInstallPromptEvent | null = null;

  /** The browser offered a native install prompt. */
  readonly canPrompt = signal(false);
  /** Running as an installed app (home screen / desktop window). */
  readonly installed = signal(isStandalone());
  /** iPhone/iPad, where installing is "Share → Add to Home Screen". */
  readonly ios = isIos();
  /** A new version was downloaded and is ready after a reload. */
  readonly updateReady = signal(false);
  readonly bannerDismissed = signal(recentlyDismissed());

  constructor() {
    const onPrompt = (e: Event) => {
      e.preventDefault(); // show our own button instead of the browser's mini-infobar
      this.deferred = e as BeforeInstallPromptEvent;
      this.canPrompt.set(true);
    };
    const onInstalled = () => {
      this.deferred = null;
      this.canPrompt.set(false);
      this.installed.set(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    const display = window.matchMedia('(display-mode: standalone)');
    const onDisplay = () => this.installed.set(isStandalone());
    display.addEventListener('change', onDisplay);

    if (this.updates.isEnabled) {
      this.updates.versionUpdates
        .pipe(filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'))
        .subscribe(() => this.updateReady.set(true));
      // An installed app can stay open for days: look for updates every 6 h.
      setInterval(() => void this.updates.checkForUpdate().catch(() => false), 6 * 3600 * 1000);
    }

    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      display.removeEventListener('change', onDisplay);
    });
  }

  /** Whether we can offer installing at all (natively or with iOS steps). */
  canInstall(): boolean {
    return !this.installed() && (this.canPrompt() || this.ios);
  }

  /** Shows the native install dialog. Returns true when the user accepted. */
  async install(): Promise<boolean> {
    if (!this.deferred) return false;
    const event = this.deferred;
    this.deferred = null;
    this.canPrompt.set(false);
    await event.prompt();
    const { outcome } = await event.userChoice;
    return outcome === 'accepted';
  }

  dismissBanner() {
    this.bannerDismissed.set(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }

  async applyUpdate() {
    try {
      await this.updates.activateUpdate();
    } finally {
      location.reload();
    }
  }
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac with touch support.
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function recentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return !!at && Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}
