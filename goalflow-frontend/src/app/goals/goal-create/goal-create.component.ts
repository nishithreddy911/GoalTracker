import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GoalService } from '../../core/services/goal.service';

@Component({
  selector: 'app-goal-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
            MatDatepickerModule, MatNativeDateModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <div class="create-card animate-fade-in-up">
        <div class="create-header">
          <h1>Create New Goal</h1>
          <p>Define your objective and set a timeline</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline">
            <mat-label>Goal Title</mat-label>
            <input matInput formControlName="title" placeholder="e.g., Learn Java, Lose 10kg" id="goal-title">
            <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Describe your goal..." id="goal-description"></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Start Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="startDate" id="goal-start-date">
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
            <mat-error *ngIf="form.get('startDate')?.hasError('required')">Start date is required</mat-error>
          </mat-form-field>

          <div class="duration-row">
            <mat-form-field appearance="outline" class="duration-value">
              <mat-label>Duration</mat-label>
              <input matInput type="number" formControlName="durationValue" min="1" id="goal-duration-value">
              <mat-error *ngIf="form.get('durationValue')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="duration-unit">
              <mat-label>Unit</mat-label>
              <mat-select formControlName="durationUnit" id="goal-duration-unit">
                <mat-option value="DAYS">Days</mat-option>
                <mat-option value="WEEKS">Weeks</mat-option>
                <mat-option value="MONTHS">Months</mat-option>
                <mat-option value="YEARS">Years</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="info-box">
            <span class="material-icons-outlined">info</span>
            <span>Duration cannot be changed after creation</span>
          </div>

          <!-- Attendance Windows -->
          <div class="windows-section" formArrayName="attendanceWindows">
            <div class="section-header-small">
              <h4>Global Attendance Windows (Optional)</h4>
              <button type="button" class="gf-btn gf-btn-ghost small" (click)="addWindow()" [disabled]="windows.length >= 5" id="add-window-btn">
                <span class="material-icons-outlined">add_time</span> Add Window
              </button>
            </div>
            <p class="windows-helper">Once configured, habits under this goal can only be logged within these times. Cannot be changed later.</p>
            
            <div *ngFor="let window of windows.controls; let i = index" [formGroupName]="i" class="window-row animate-fade-in-up">
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>Start Time</mat-label>
                <input matInput type="time" formControlName="startTime" required>
              </mat-form-field>
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>End Time</mat-label>
                <input matInput type="time" formControlName="endTime" required>
              </mat-form-field>
              <button type="button" class="gf-btn gf-btn-ghost icon-only danger" (click)="removeWindow(i)" title="Remove Window">
                <span class="material-icons-outlined">close</span>
              </button>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="gf-btn gf-btn-ghost" (click)="cancel()">Cancel</button>
            <button type="submit" class="gf-btn gf-btn-primary" [disabled]="loading || form.invalid" id="goal-submit">
              <mat-spinner *ngIf="loading" diameter="18"></mat-spinner>
              <span *ngIf="!loading">Create Goal</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .create-card {
      max-width: 560px;
      margin: 0 auto;
      padding: 40px;
      background: var(--bg-card);
      backdrop-filter: blur(12px);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
    }
    .create-header { margin-bottom: 32px; }
    .create-header h1 { font-size: 1.5rem; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .create-header p { color: var(--text-muted); margin-top: 4px; font-size: 0.875rem; }
    form { display: flex; flex-direction: column; gap: 4px; }
    .duration-row { display: flex; gap: 12px; }
    .duration-value { flex: 1; }
    .duration-unit { flex: 1; }
    .info-box { display: flex; align-items: center; gap: 8px; padding: 12px 16px; background: rgba(99, 102, 241, 0.08); border-radius: var(--radius-sm); color: var(--accent-primary); font-size: 0.8rem; margin: 8px 0 16px; }
    .info-box .material-icons-outlined { font-size: 18px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    ::ng-deep .mat-mdc-form-field .mdc-text-field--outlined { background: var(--bg-glass) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-floating-label, ::ng-deep .mat-mdc-form-field .mat-mdc-input-element { color: var(--text-primary) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-notched-outline__leading, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__trailing, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__notch { border-color: var(--border) !important; }
    ::ng-deep .mat-mdc-select-value { color: var(--text-primary) !important; }

    .windows-section { margin-top: 16px; padding: 16px; background: rgba(0,0,0,0.2); border-radius: var(--radius-md); border: 1px dashed var(--border); }
    .section-header-small { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .section-header-small h4 { font-size: 0.9rem; color: var(--text-primary); }
    .windows-helper { font-size: 0.75rem; color: var(--warning); margin-bottom: 12px; }
    .window-row { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 8px; }
    .flex-1 { flex: 1; }
    .icon-only { padding: 8px; margin-top: 4px; }
    .danger { color: var(--danger); border-color: rgba(248,113,113,0.3); }
    .danger:hover { background: rgba(248,113,113,0.1); border-color: var(--danger); }
  `]
})
export class GoalCreateComponent {
  form: FormGroup;
  loading = false;

  constructor(private fb: FormBuilder, private goalService: GoalService, private router: Router) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      startDate: [new Date(), Validators.required],
      durationValue: [30, [Validators.required, Validators.min(1)]],
      durationUnit: ['DAYS', Validators.required],
      attendanceWindows: this.fb.array([])
    });
  }

  get windows() {
    return this.form.get('attendanceWindows') as FormArray;
  }

  addWindow() {
    if (this.windows.length >= 5) return;
    this.windows.push(this.fb.group({
      startTime: ['09:00', Validators.required],
      endTime: ['17:00', Validators.required]
    }));
  }

  removeWindow(index: number) {
    this.windows.removeAt(index);
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    const value = this.form.value;
    const request = {
      ...value,
      startDate: this.formatDate(value.startDate)
    };
    this.goalService.createGoal(request).subscribe({
      next: (goal) => this.router.navigate(['/goals', goal.id]),
      error: () => this.loading = false
    });
  }

  cancel() { this.router.navigate(['/goals']); }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
