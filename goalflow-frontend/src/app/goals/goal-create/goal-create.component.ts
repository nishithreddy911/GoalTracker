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

        <!-- Header -->
        <div class="create-header">
          <div class="header-icon">
            <span class="material-icons-outlined">flag</span>
          </div>
          <div>
            <h1>Create New Goal</h1>
            <p>Define your objective, set a timeline, and configure attendance</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">

          <!-- Section 1: Basic Info -->
          <div class="form-section">
            <div class="section-label">
              <span class="material-icons-outlined">edit_note</span>
              Basic Information
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Goal Title</mat-label>
              <input matInput formControlName="title" placeholder="e.g., Learn Java, Lose 10kg" id="goal-title">
              <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3" placeholder="Describe your goal..." id="goal-description"></textarea>
            </mat-form-field>
          </div>

          <!-- Section 2: Timeline -->
          <div class="form-section">
            <div class="section-label">
              <span class="material-icons-outlined">calendar_month</span>
              Timeline
            </div>

            <div class="form-row-3">
              <mat-form-field appearance="outline" class="col-date">
                <mat-label>Start Date</mat-label>
                <input matInput [matDatepicker]="picker" formControlName="startDate" [min]="minDate" id="goal-start-date">
                <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
                <mat-error *ngIf="form.get('startDate')?.hasError('required')">Start date is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="col-dur">
                <mat-label>Duration</mat-label>
                <input matInput type="number" formControlName="durationValue" min="1" id="goal-duration-value">
                <mat-error *ngIf="form.get('durationValue')?.hasError('required')">Required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="col-unit">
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
          </div>

          <!-- Section 2.5: Attendance Level -->
          <div class="form-section">
            <div class="section-label">
              <span class="material-icons-outlined">settings</span>
              Attendance Level
            </div>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Track attendance at</mat-label>
              <mat-select formControlName="attendanceLevel" id="goal-attendance-level">
                <mat-option value="GOAL">Goal Level (All habits share same windows)</mat-option>
                <mat-option value="HABIT">Habit Level (Each habit has its own windows)</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <!-- Section 3: Attendance Windows -->
          <div class="form-section" formArrayName="attendanceWindows" *ngIf="form.get('attendanceLevel')?.value === 'GOAL'">
            <div class="section-label-row">
              <div class="section-label">
                <span class="material-icons-outlined">schedule</span>
                Attendance Windows
                <span class="optional-tag">Optional</span>
              </div>
              <button type="button" class="add-window-btn" (click)="addWindow()" [disabled]="windows.length >= 5" id="add-window-btn">
                <span class="material-icons-outlined">add</span>
                Add Window
              </button>
            </div>

            <p class="section-hint">
              Define time ranges when habits can be logged. Once set, this cannot be changed later.
            </p>

            <!-- Empty state -->
            <div class="windows-empty" *ngIf="windows.length === 0">
              <span class="material-icons-outlined empty-icon">timer_off</span>
              <span>No attendance windows configured — habits can be logged anytime</span>
            </div>

            <!-- Window rows -->
            <div *ngFor="let window of windows.controls; let i = index" [formGroupName]="i" class="window-card animate-fade-in-up">
              <div class="window-number">{{ i + 1 }}</div>
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>Start Time</mat-label>
                <input matInput type="time" formControlName="startTime" required>
              </mat-form-field>
              <span class="window-separator">
                <span class="material-icons-outlined">arrow_forward</span>
              </span>
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>End Time</mat-label>
                <input matInput type="time" formControlName="endTime" required>
              </mat-form-field>
              <button type="button" class="remove-window-btn" (click)="removeWindow(i)" title="Remove Window">
                <span class="material-icons-outlined">close</span>
              </button>
            </div>
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <button type="button" class="gf-btn gf-btn-ghost" (click)="cancel()">Cancel</button>
            <button type="submit" class="gf-btn gf-btn-primary submit-btn" [disabled]="loading || form.invalid" id="goal-submit">
              <mat-spinner *ngIf="loading" diameter="18"></mat-spinner>
              <span class="material-icons-outlined" *ngIf="!loading">rocket_launch</span>
              <span *ngIf="!loading">Create Goal</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    /* ========== CARD ========== */
    .create-card {
      max-width: 680px;
      margin: 0 auto;
      padding: 0;
      background: var(--bg-card);
      backdrop-filter: blur(12px);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      overflow: hidden;
    }

    /* ========== HEADER ========== */
    .create-header {
      display: flex; align-items: center; gap: 16px;
      padding: 32px 36px 28px;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(192,132,252,0.04) 100%);
    }
    .header-icon {
      width: 48px; height: 48px; border-radius: 14px;
      background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(192,132,252,0.1));
      border: 1px solid rgba(129,140,248,0.2);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .header-icon .material-icons-outlined { font-size: 24px; color: #818cf8; }
    .create-header h1 {
      font-size: 1.4rem; font-weight: 700; margin: 0;
      background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .create-header p { color: var(--text-muted); margin-top: 2px; font-size: 0.82rem; }

    /* ========== FORM ========== */
    form { padding: 32px 36px; display: flex; flex-direction: column; gap: 0; }

    /* ========== SECTIONS ========== */
    .form-section {
      margin-bottom: 28px;
      padding-bottom: 28px;
      border-bottom: 1px solid rgba(255,255,255,0.04);
    }
    .form-section:last-of-type { border-bottom: none; margin-bottom: 8px; padding-bottom: 0; }

    .section-label {
      display: flex; align-items: center; gap: 8px;
      font-size: 0.88rem; font-weight: 600; color: var(--text-primary);
      margin-bottom: 16px;
    }
    .section-label .material-icons-outlined { font-size: 18px; color: var(--accent-primary); }
    .optional-tag {
      font-size: 0.65rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;
      padding: 2px 8px; border-radius: 10px;
      background: rgba(255,255,255,0.05); color: var(--text-muted);
      border: 1px solid var(--border);
    }

    .section-label-row {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 8px;
    }
    .section-label-row .section-label { margin-bottom: 0; }

    .section-hint {
      font-size: 0.78rem; color: var(--text-muted); margin-bottom: 16px;
      padding-left: 26px;
    }

    .full-width { width: 100%; }

    /* ========== TIMELINE ROW (3 cols) ========== */
    .form-row-3 {
      display: grid; grid-template-columns: 1.4fr 0.8fr 0.8fr; gap: 14px;
      align-items: start;
    }

    /* ========== INFO BOX ========== */
    .info-box {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 14px;
      background: rgba(99, 102, 241, 0.06);
      border: 1px solid rgba(99, 102, 241, 0.12);
      border-radius: var(--radius-sm);
      color: var(--accent-primary); font-size: 0.78rem;
      margin-top: 4px;
    }
    .info-box .material-icons-outlined { font-size: 16px; flex-shrink: 0; }

    /* ========== ATTENDANCE WINDOWS ========== */
    .add-window-btn {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 14px; border-radius: 8px;
      background: rgba(99,102,241,0.08);
      border: 1px solid rgba(99,102,241,0.2);
      color: var(--accent-primary); font-size: 0.78rem; font-weight: 600;
      cursor: pointer; transition: var(--transition);
      font-family: var(--font-family);
    }
    .add-window-btn:hover:not(:disabled) {
      background: rgba(99,102,241,0.15); border-color: var(--accent-primary);
    }
    .add-window-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .add-window-btn .material-icons-outlined { font-size: 16px; }

    .windows-empty {
      display: flex; align-items: center; gap: 10px;
      padding: 16px 20px;
      background: rgba(255,255,255,0.02);
      border: 1px dashed rgba(255,255,255,0.08);
      border-radius: var(--radius-sm);
      color: var(--text-muted); font-size: 0.82rem;
    }
    .empty-icon { font-size: 20px; color: var(--text-muted); opacity: 0.5; }

    .window-card {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 16px;
      background: rgba(255,255,255,0.02);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: var(--radius-sm);
      margin-bottom: 10px;
      transition: var(--transition);
      height: 60px; /* Force uniform height */
    }
    .window-card:hover { border-color: rgba(99,102,241,0.2); }

    .window-number {
      width: 28px; height: 28px; border-radius: 8px;
      background: rgba(99,102,241,0.1); color: var(--accent-primary);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
    }
    .window-separator {
      display: flex; align-items: center; color: var(--text-muted);
      padding: 0 2px;
    }
    .window-separator .material-icons-outlined { font-size: 18px; }

    .flex-1 { flex: 1; }

    .remove-window-btn {
      width: 32px; height: 32px; border-radius: 8px;
      background: rgba(248,113,113,0.08);
      border: 1px solid rgba(248,113,113,0.15);
      color: #f87171; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: var(--transition); flex-shrink: 0;
    }
    .remove-window-btn:hover {
      background: rgba(248,113,113,0.15); border-color: #f87171;
    }
    .remove-window-btn .material-icons-outlined { font-size: 16px; }

    /* ========== ACTIONS ========== */
    .form-actions {
      display: flex; justify-content: center; gap: 16px;
      margin-top: 24px; padding-top: 24px;
      border-top: 1px solid rgba(255,255,255,0.04);
    }
    .submit-btn {
      display: inline-flex; align-items: center; gap: 8px;
    }
    .submit-btn .material-icons-outlined { font-size: 18px; }

    /* ========== MAT OVERRIDES ========== */
    ::ng-deep .mat-mdc-form-field .mdc-text-field--outlined { background: var(--bg-glass) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-floating-label, ::ng-deep .mat-mdc-form-field .mat-mdc-input-element { color: var(--text-primary) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-notched-outline__leading, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__trailing, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__notch { border-color: var(--border) !important; }
    ::ng-deep .mat-mdc-select-value { color: var(--text-primary) !important; }
    ::ng-deep .window-card .mat-mdc-form-field-subscript-wrapper { display: none; }

    /* ========== RESPONSIVE ========== */
    @media (max-width: 600px) {
      .create-card { margin: 0 -16px; border-radius: 0; }
      .create-header, form { padding-left: 20px; padding-right: 20px; }
      .form-row-3 { grid-template-columns: 1fr; }
    }
  `]
})
export class GoalCreateComponent {
  form: FormGroup;
  loading = false;
  minDate = new Date();

  constructor(private fb: FormBuilder, private goalService: GoalService, private router: Router) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      startDate: [new Date(), Validators.required],
      durationValue: [30, [Validators.required, Validators.min(1)]],
      durationUnit: ['DAYS', Validators.required],
      attendanceLevel: ['GOAL', Validators.required],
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
    // Use local timezone to avoid UTC shift (IST is +5:30, toISOString would shift to previous day)
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
