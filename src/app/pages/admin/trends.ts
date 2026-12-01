import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { errorMessage } from '../../core/auth.interceptor';
import { AdminApi, CatalogService } from '../../core/data.service';
import { seasonLabel, styleLabel } from '../../core/labels';
import { lang, t, TranslatePipe } from '../../core/i18n/i18n';
import { Trend } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { confirmAction } from '../../shared/confirm';
import { Icon } from '../../shared/icon';

type TrendForm = Omit<Trend, 'id'> & { id: string | null };

@Component({
  selector: 'app-admin-trends',
  imports: [FormsModule, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>{{ 'trendsAdmin.title' | t }}</h1>
          <p>{{ 'trendsAdmin.subtitle' | t }}</p>
        </div>
        <button class="btn primary" (click)="open()">
          <app-icon name="plus" />{{ 'trendsAdmin.new' | t }}
        </button>
      </header>

      <div class="grid">
        @for (t of trends(); track t.id) {
          <article class="card trend" [class.off]="!t.active">
            <div class="colors">
              @for (c of t.colors; track c) {
                <span [style.background]="c" [title]="c"></span>
              }
            </div>
            <div class="row">
              <h3>{{ displayName(t) }}</h3>
              <span class="spacer"></span><span class="badge">{{ seasonLabel(t.season) }}</span>
            </div>
            <p class="small muted">{{ displayDescription(t) }}</p>
            <div class="chips">
              @for (s of t.styles; track s) {
                <span class="chip static">{{ styleLabel(s) }}</span>
              }
            </div>
            <div class="row">
              <span class="badge" [class.ok]="t.active">{{
                (t.active ? 'trendsAdmin.active' : 'trendsAdmin.inactive') | t
              }}</span>
              <span class="spacer"></span>
              <button
                class="btn sm icon ghost"
                (click)="open(t)"
                [attr.aria-label]="'trendsAdmin.edit' | t"
              >
                <app-icon name="edit" />
              </button>
              <button
                class="btn sm icon ghost"
                (click)="remove(t)"
                [attr.aria-label]="'trendsAdmin.delete' | t"
              >
                <app-icon name="trash" />
              </button>
            </div>
          </article>
        }
      </div>
    </div>

    <dialog #dialog class="dialog">
      <form class="dialog-body" (ngSubmit)="save()">
        <h2>{{ (form.id ? 'trendsAdmin.editTitle' : 'trendsAdmin.newTitle') | t }}</h2>
        <label class="field"
          ><span>{{ 'trendsAdmin.name' | t }}</span
          ><input class="input" name="name" [(ngModel)]="form.name" required maxlength="80"
        /></label>
        <label class="field"
          ><span>{{ 'trendsAdmin.description' | t }}</span
          ><textarea
            class="input"
            name="description"
            rows="2"
            [(ngModel)]="form.description"
            maxlength="400"
          ></textarea>
        </label>
        <p class="muted small">{{ 'trendsAdmin.englishHint' | t }}</p>
        <label class="field"
          ><span>{{ 'trendsAdmin.nameEn' | t }}</span
          ><input class="input" name="nameEn" lang="en" [(ngModel)]="form.nameEn" maxlength="80"
        /></label>
        <label class="field"
          ><span>{{ 'trendsAdmin.descriptionEn' | t }}</span
          ><textarea
            class="input"
            name="descriptionEn"
            lang="en"
            rows="2"
            [(ngModel)]="form.descriptionEn"
            maxlength="400"
          ></textarea>
        </label>
        <label class="field">
          <span>{{ 'trendsAdmin.season' | t }}</span>
          <select class="input" name="season" [(ngModel)]="form.season">
            @for (s of seasonKeys; track s) {
              <option [value]="s">{{ seasonLabel(s) }}</option>
            }
          </select>
        </label>
        <div class="field">
          <span>{{ 'trendsAdmin.colors' | t }}</span>
          <div class="row">
            @for (c of form.colors; track $index) {
              <span class="color"
                ><input
                  type="color"
                  [value]="c"
                  (change)="setColor($index, $any($event.target).value)" /><button
                  type="button"
                  class="btn sm icon ghost"
                  (click)="removeColor($index)"
                >
                  <app-icon name="x" /></button
              ></span>
            }
            @if (form.colors.length < 8) {
              <button type="button" class="btn sm ghost" (click)="addColor()">
                <app-icon name="plus" />{{ 'trendsAdmin.color' | t }}
              </button>
            }
          </div>
        </div>
        <div class="field">
          <span>{{ 'trendsAdmin.styles' | t }}</span>
          <div class="chips">
            @for (s of catalog.catalog()?.styles ?? []; track s) {
              <button
                type="button"
                class="chip"
                [class.on]="form.styles.includes(s)"
                (click)="toggle(form.styles, s)"
              >
                {{ styleLabel(s) }}
              </button>
            }
          </div>
        </div>
        <div class="field">
          <span>{{ 'trendsAdmin.keyGarments' | t }}</span>
          <div class="chips">
            @for (c of catalog.catalog()?.categories ?? []; track c.code) {
              <button
                type="button"
                class="chip"
                [class.on]="form.categories.includes(c.code)"
                (click)="toggle(form.categories, c.code)"
              >
                {{ c.label }}
              </button>
            }
          </div>
        </div>
        <label class="row"
          ><input type="checkbox" name="active" [(ngModel)]="form.active" />{{
            'trendsAdmin.active' | t
          }}</label
        >
        <div class="row">
          <span class="spacer"></span>
          <button type="button" class="btn ghost" (click)="dialog.close()">
            {{ 'common.cancel' | t }}
          </button>
          <button class="btn primary" type="submit">{{ 'common.save' | t }}</button>
        </div>
      </form>
    </dialog>
  `,
  styles: `
    .grid {
      display: grid;
      gap: 14px;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    }
    .trend {
      display: grid;
      gap: 10px;
      align-content: start;
    }
    .trend.off {
      opacity: 0.6;
    }
    .colors {
      display: flex;
    }
    .colors span {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px solid var(--surface);
      margin-right: -8px;
    }
    .color {
      display: inline-flex;
      align-items: center;
    }
    .color input {
      width: 36px;
      height: 36px;
      border: 0;
      padding: 0;
      background: none;
    }
    .dialog {
      width: min(94vw, 620px);
    }
    .dialog .chips {
      max-height: 160px;
      overflow-y: auto;
    }
  `,
})
export class AdminTrendsPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly catalog = inject(CatalogService);
  protected readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly styleLabel = styleLabel;
  protected readonly seasonLabel = seasonLabel;
  protected readonly displayName = (tr: Trend) => (lang() === 'en' && tr.nameEn) || tr.name;
  protected readonly displayDescription = (tr: Trend) =>
    (lang() === 'en' && tr.descriptionEn) || tr.description;
  protected readonly seasonKeys = ['all', 'spring', 'summer', 'autumn', 'winter'];
  protected readonly trends = signal<Trend[]>([]);
  protected form: TrendForm = this.blank();

  constructor() {
    void this.load();
  }

  private blank(): TrendForm {
    return {
      id: null,
      name: '',
      description: '',
      nameEn: '',
      descriptionEn: '',
      season: 'all',
      colors: ['#b5543c'],
      styles: [],
      categories: [],
      active: true,
    };
  }

  async load() {
    try {
      this.trends.set(await this.api.trends());
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  open(t?: Trend) {
    this.form = t
      ? { ...t, colors: [...t.colors], styles: [...t.styles], categories: [...t.categories] }
      : this.blank();
    this.dialog()?.nativeElement.showModal();
  }

  toggle(list: string[], v: string) {
    const i = list.indexOf(v);
    if (i >= 0) list.splice(i, 1);
    else list.push(v);
  }
  setColor(i: number, v: string) {
    this.form.colors[i] = v;
  }
  addColor() {
    this.form.colors.push('#888888');
  }
  removeColor(i: number) {
    this.form.colors.splice(i, 1);
  }

  async save() {
    const { id, ...data } = this.form;
    if (data.name.trim().length < 2) {
      this.toast.error(t('trendsAdmin.nameRequired'));
      return;
    }
    try {
      if (id) await this.api.updateTrend(id, data);
      else await this.api.createTrend(data);
      this.dialog()?.nativeElement.close();
      this.toast.success(t('trendsAdmin.saved'));
      await this.load();
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  async remove(trend: Trend) {
    if (!confirmAction(t('trendsAdmin.confirmDelete', { name: trend.name }))) return;
    try {
      await this.api.deleteTrend(trend.id);
      await this.load();
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
