import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';

import { Role, User } from '../../models/user';
import { UserService } from '../../services/user';

const emptyForm = () => ({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  roleId: 0,
  active: true
});

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html'
})
export class Users {
  private readonly service = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);

  readonly labels: Record<string, string> = { ADMIN: 'Administrator', USER: 'Službenik' };
  readonly currentEmail = sessionStorage.getItem('city_issues_email');

  readonly users = signal<User[]>([]);
  readonly roles = signal<Role[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly editing = signal<User | null>(null);
  form = emptyForm();

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set('');
    forkJoin({ users: this.service.getAll(), roles: this.service.getRoles() })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: ({ users, roles }) => {
          this.users.set(users);
          this.roles.set(roles);
          this.resetForm();
          this.loading.set(false);
        },
        error: () => {
          this.loadError.set('Korisnici se trenutno ne mogu učitati.');
          this.loading.set(false);
        }
      });
  }

  edit(user: User): void {
    this.error.set('');
    this.message.set('');
    this.editing.set(user);
    this.form = { ...user, password: '' };
  }

  cancel(): void {
    this.error.set('');
    this.resetForm();
  }

  save(): void {
    if (this.saving()) return;

    const { password, active, roleId } = this.form;
    const firstName = this.form.firstName.trim();
    const lastName = this.form.lastName.trim();
    const email = this.form.email.trim();
    const user = this.editing();

    this.message.set('');
    if (!firstName || !lastName || !email) {
      this.error.set('Molimo popunite sva obavezna polja.');
      return;
    }
    if (!user && password.length < 12) {
      this.error.set('Lozinka mora imati najmanje 12 znakova.');
      return;
    }

    const details = { firstName, lastName, email, roleId };
    this.run(
      user
        ? this.service.update(user.id, { ...details, active })
        : this.service.create({ ...details, password }),
      saved => {
        this.users.update(users => user
          ? users.map(existing => existing.id === saved.id ? saved : existing)
          : [...users, saved]);
        this.message.set(user ? 'Izmjene su sačuvane.' : 'Korisnik je kreiran.');
        this.resetForm();
      }
    );
  }

  remove(user: User): void {
    if (this.saving() || !confirm(`Obrisati korisnika ${user.firstName} ${user.lastName}?`)) return;

    this.message.set('');
    this.run(this.service.delete(user.id), () => {
      this.users.update(users => users.filter(existing => existing.id !== user.id));
      this.message.set('Korisnik je obrisan.');
      if (this.editing()?.id === user.id) this.resetForm();
    });
  }

  private run<T>(request: Observable<T>, done: (result: T) => void): void {
    this.saving.set(true);
    this.error.set('');
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        this.saving.set(false);
        done(result);
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(
          error.status === 409 ? 'Korisnik s ovom email adresom već postoji.'
            : error.status === 400 ? 'Podaci nisu ispravni. Provjerite unos.'
              : 'Akcija nije uspjela. Pokušajte ponovo.');
      }
    });
  }

  private resetForm(): void {
    this.editing.set(null);
    this.form = emptyForm();
    this.form.roleId = this.roles().find(role => role.name === 'USER')?.id ?? 0;
  }
}
