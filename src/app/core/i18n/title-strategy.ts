import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { t } from './i18n';

/** Route titles are dictionary keys (`titles.*`), translated when the page opens. */
@Injectable()
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot) {
    const key = this.buildTitle(snapshot);
    this.title.setTitle(key ? `${t(key)} · Outfy` : 'Outfy');
  }
}
