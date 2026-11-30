import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';
import { Icon } from './icon';

@Component({
  selector: 'app-toasts',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts" role="status" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <button class="toast" [class]="t.kind" (click)="toast.dismiss(t.id)">
          <app-icon [name]="t.kind === 'error' ? 'x' : 'check'" />
          <span>{{ t.text }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      z-index: 100;
      left: 50%;
      transform: translateX(-50%);
      bottom: calc(84px + env(safe-area-inset-bottom));
      display: grid;
      gap: 8px;
      width: min(92vw, 420px);
    }
    @media (min-width: 900px) {
      .toasts {
        bottom: 24px;
      }
    }
    .toast {
      display: flex;
      gap: 10px;
      align-items: center;
      text-align: left;
      border: 0;
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      background: var(--ink);
      color: var(--bg);
      box-shadow: var(--shadow-lg);
      font: inherit;
      cursor: pointer;
      animation: up 0.2s ease-out;
    }
    .toast.error {
      background: var(--danger);
      color: #fff;
    }
    .toast.success app-icon {
      color: #7ee2a8;
    }
    @keyframes up {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
  `,
})
export class Toasts {
  protected readonly toast = inject(ToastService);
}
