import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { GarmentArt } from '../../shared/garment-art';
import { Logo } from '../../shared/logo';
import { LangSwitch } from '../../shared/lang-switch';
import { t, TranslatePipe } from '../../core/i18n/i18n';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, GarmentArt, Logo, LangSwitch, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './register.html',
  styleUrl: './auth.scss',
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    fashionPreference: ['' as '' | 'women' | 'men' | 'any'],
  });
  protected readonly sexOptions = [
    { value: 'women', label: 'auth.sexWomen' },
    { value: 'men', label: 'auth.sexMen' },
    { value: 'any', label: 'auth.sexAny' },
  ] as const;
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    try {
      const { name, email, password, fashionPreference } = this.form.getRawValue();
      await this.auth.register(name, email, password, fashionPreference || undefined);
      await this.router.navigateByUrl('/armario/nueva');
    } catch (e) {
      this.error.set(errorMessage(e, t('auth.registerFailed')));
    } finally {
      this.loading.set(false);
    }
  }
}
