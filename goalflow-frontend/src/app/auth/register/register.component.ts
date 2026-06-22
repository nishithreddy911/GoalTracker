import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatCardModule, MatFormFieldModule,
            MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="auth-container">
      <div class="auth-bg">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
      </div>

      <div class="auth-card animate-fade-in-up">
        <div class="auth-header">
          <span class="material-icons-outlined auth-logo">track_changes</span>
          <h1>Create your account</h1>
          <p>Start your journey to better habits</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline">
            <mat-label>Full Name</mat-label>
            <input matInput formControlName="name" placeholder="John Doe" id="register-name">
            <mat-icon matPrefix fontSet="material-icons-outlined">person</mat-icon>
            <mat-error *ngIf="form.get('name')?.hasError('required')">Name is required</mat-error>
            <mat-error *ngIf="form.get('name')?.hasError('minlength')">At least 2 characters</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" type="email" placeholder="you@example.com" id="register-email">
            <mat-icon matPrefix fontSet="material-icons-outlined">email</mat-icon>
            <mat-error *ngIf="form.get('email')?.hasError('required')">Email is required</mat-error>
            <mat-error *ngIf="form.get('email')?.hasError('email')">Invalid email</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput formControlName="password" [type]="hidePassword ? 'password' : 'text'" id="register-password">
            <mat-icon matPrefix fontSet="material-icons-outlined">lock</mat-icon>
            <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
              <mat-icon fontSet="material-icons-outlined">{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            <mat-error *ngIf="form.get('password')?.hasError('required')">Password is required</mat-error>
            <mat-error *ngIf="form.get('password')?.hasError('minlength')">At least 6 characters</mat-error>
          </mat-form-field>

          <button mat-flat-button class="submit-btn" type="submit" [disabled]="loading || form.invalid" id="register-submit">
            <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
            <span *ngIf="!loading">Create Account</span>
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? <a routerLink="/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .auth-bg { position: absolute; inset: 0; pointer-events: none; }
    .orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.4; animation: float 8s ease-in-out infinite; }
    .orb-1 { width: 400px; height: 400px; background: radial-gradient(circle, #6366f1, transparent); top: -100px; left: -100px; }
    .orb-2 { width: 300px; height: 300px; background: radial-gradient(circle, #8b5cf6, transparent); bottom: -50px; right: -50px; animation-delay: 2s; }
    .orb-3 { width: 200px; height: 200px; background: radial-gradient(circle, #a78bfa, transparent); top: 50%; right: 30%; animation-delay: 4s; }
    @keyframes float { 0%, 100% { transform: translate(0, 0); } 33% { transform: translate(20px, -20px); } 66% { transform: translate(-15px, 15px); } }

    .auth-card { width: 100%; max-width: 420px; padding: 48px 40px; background: rgba(17, 24, 39, 0.7); backdrop-filter: blur(24px); border: 1px solid var(--border); border-radius: var(--radius-xl); position: relative; z-index: 1; }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .auth-logo { font-size: 2.5rem; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .auth-header h1 { margin-top: 16px; font-size: 1.5rem; }
    .auth-header p { margin-top: 8px; color: var(--text-muted); font-size: 0.875rem; }
    form { display: flex; flex-direction: column; gap: 4px; }
    .submit-btn { width: 100%; height: 48px; margin-top: 8px; background: var(--accent-gradient) !important; color: white !important; font-weight: 600; font-size: 0.95rem; border-radius: var(--radius-sm) !important; }
    .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(99, 102, 241, 0.4); }
    .auth-footer { text-align: center; margin-top: 24px; color: var(--text-muted); font-size: 0.875rem; }
    .auth-footer a { color: var(--accent-primary); font-weight: 500; }
    ::ng-deep .mat-mdc-form-field .mdc-text-field--outlined { background: var(--bg-glass) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-floating-label, ::ng-deep .mat-mdc-form-field .mat-mdc-input-element { color: var(--text-primary) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-notched-outline__leading, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__trailing, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__notch { border-color: var(--border) !important; }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  hidePassword = true;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.register(this.form.value).subscribe({
      next: () => this.router.navigate(['/goals']),
      error: () => this.loading = false
    });
  }
}
