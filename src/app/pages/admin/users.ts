import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { AdminApi } from '../../core/data.service';
import { AdminUser, Role } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { confirmAction } from '../../shared/confirm';
import { Icon } from '../../shared/icon';

interface UserForm {
  id: string | null;
  name: string;
  email: string;
  password: string;
  role: Role;
  active: boolean;
}

@Component({
  selector: 'app-admin-users',
  imports: [DatePipe, FormsModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.html',
  styles: `
    .filters {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .filters .input {
      width: auto;
    }
    .filters .search {
      flex: 1;
      min-width: 200px;
    }
    .user {
      display: flex;
      gap: 10px;
      align-items: center;
      min-width: 200px;
    }
    .avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--surface-2);
      font-weight: 700;
      font-size: 0.8rem;
      flex-shrink: 0;
    }
    .user div {
      display: grid;
      line-height: 1.25;
    }
    .num {
      text-align: center;
    }
    .actions {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }
    .pager {
      display: flex;
      gap: 10px;
      align-items: center;
      justify-content: flex-end;
    }
    .switch {
      display: flex;
      gap: 10px;
      align-items: center;
      font-weight: 600;
    }
    .cards {
      display: none;
    }
    @media (max-width: 760px) {
      .table-wrap {
        display: none;
      }
      .cards {
        display: grid;
        gap: 10px;
      }
      .ucard {
        display: grid;
        gap: 8px;
      }
    }
  `,
})
export class AdminUsersPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  protected search = '';
  protected role = '';
  protected status = '';
  protected readonly page = signal(1);
  protected readonly pageSize = 20;
  protected readonly users = signal<AdminUser[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize)));

  protected form: UserForm = this.blank();
  protected readonly formError = signal<string | null>(null);
  protected readonly saving = signal(false);
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    void this.load();
  }

  initials(name: string) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  async load() {
    this.loading.set(true);
    try {
      const res = await this.api.users({
        search: this.search.trim(),
        role: this.role,
        status: this.status,
        page: this.page(),
        pageSize: this.pageSize,
      });
      this.users.set(res.items);
      this.total.set(res.total);
    } catch (e) {
      this.toast.error(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  onFilter(debounce = false) {
    this.page.set(1);
    clearTimeout(this.searchTimer);
    if (debounce) this.searchTimer = setTimeout(() => void this.load(), 300);
    else void this.load();
  }

  goTo(page: number) {
    this.page.set(page);
    void this.load();
  }

  private blank(): UserForm {
    return { id: null, name: '', email: '', password: '', role: 'USER', active: true };
  }

  openCreate() {
    this.form = this.blank();
    this.formError.set(null);
    this.dialog()?.nativeElement.showModal();
  }

  openEdit(u: AdminUser) {
    this.form = {
      id: u.id,
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      active: u.active,
    };
    this.formError.set(null);
    this.dialog()?.nativeElement.showModal();
  }

  close() {
    this.dialog()?.nativeElement.close();
  }

  async submit() {
    const f = this.form;
    if (
      f.name.trim().length < 2 ||
      !f.email.includes('@') ||
      (!f.id && f.password.length < 8) ||
      (f.password && f.password.length < 8)
    ) {
      this.formError.set(
        'Revisa los datos: nombre, email válido y contraseña de al menos 8 caracteres.',
      );
      return;
    }
    this.saving.set(true);
    this.formError.set(null);
    try {
      if (f.id) {
        await this.api.updateUser(f.id, {
          name: f.name.trim(),
          email: f.email.trim(),
          role: f.role,
          active: f.active,
          ...(f.password && { password: f.password }),
        });
        this.toast.success('Usuario actualizado');
      } else {
        await this.api.createUser({
          name: f.name.trim(),
          email: f.email.trim(),
          password: f.password,
          role: f.role,
          active: f.active,
        });
        this.toast.success('Usuario creado');
      }
      this.close();
      await this.load();
    } catch (e) {
      this.formError.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }

  async toggleActive(u: AdminUser) {
    try {
      await this.api.updateUser(u.id, { active: !u.active });
      this.toast.success(u.active ? 'Usuario desactivado' : 'Usuario activado');
      await this.load();
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }

  async remove(u: AdminUser) {
    if (
      !confirmAction(
        `¿Eliminar a ${u.name} (${u.email})? Se borrarán también sus prendas y outfits. No se puede deshacer.`,
      )
    )
      return;
    try {
      await this.api.deleteUser(u.id);
      this.toast.success('Usuario eliminado');
      await this.load();
    } catch (e) {
      this.toast.error(errorMessage(e));
    }
  }
}
