import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthCookieService } from '../../services/auth-cookie.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private readonly authCookieService = inject(AuthCookieService);

  isSubmitting = signal(false);
  authError = signal<string | null>(null);

  showPassword = signal<boolean>(false);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rememberMe: [false]
  });

  togglePassword() {
    this.showPassword.update(value => !value);
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const request = this.loginForm.getRawValue();

    this.authCookieService.login(request).subscribe({
      next: () => {
        console.log('Inicio exitoso');
        if (this.authCookieService.isAdmin()) this.router.navigate(['/admin']);
        else this.router.navigate(['/start']);
      },
      error: (error) => {
        console.error('login-form: ', error);
      }
    });
  }

  onForgotPassword(): void {
    console.log('Redirigiendo a recuperación de contraseña...');
  }
}
