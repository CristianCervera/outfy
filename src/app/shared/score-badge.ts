import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '../core/i18n/i18n';

@Component({
  selector: 'app-score',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="score" [class]="level()" [title]="'common.score' | t: { n: rounded() }"
    >{{ rounded() }}<small>/100</small></span
  >`,
  styles: `
    .score {
      display: inline-flex;
      align-items: baseline;
      gap: 1px;
      font-weight: 700;
      font-size: 0.95rem;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--surface-2);
    }
    small {
      font-size: 0.65rem;
      font-weight: 500;
      opacity: 0.7;
    }
    .high {
      background: var(--ok-soft);
      color: var(--ok);
    }
    .mid {
      background: var(--warn-soft);
      color: var(--warn);
    }
    .low {
      background: var(--danger-soft);
      color: var(--danger);
    }
  `,
})
export class ScoreBadge {
  readonly value = input.required<number>();
  protected readonly rounded = computed(() => Math.round(this.value()));
  protected readonly level = computed(() =>
    this.value() >= 75 ? 'high' : this.value() >= 55 ? 'mid' : 'low',
  );
}
