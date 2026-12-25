import {
  Component,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  AuthService
} from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  email = '';
  password = '';

  errorMessage = '';
  loading = false;

  login(): void {

    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {

      this.errorMessage =
        'Molimo unesite email i lozinku.';

      return;
    }

    this.loading = true;

    this.authService.login({

      email: this.email.trim(),
      password: this.password

    }).subscribe({

      next: () => {

        this.loading = false;

        this.router.navigate([
          '/admin/dashboard'
        ]);

      },

      error: (error) => {

        this.loading = false;

        if (error.status === 401) {

          this.errorMessage =
            'Pogrešan email ili lozinka.';

        } else {

          this.errorMessage =
            'Došlo je do greške prilikom prijave. Pokušajte ponovo.';

        }

        this.cdr.detectChanges();

      }

    });

  }

}