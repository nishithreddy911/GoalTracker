import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GoalService } from '../../core/services/goal.service';
import { Goal, GoalStatus } from '../../core/models';

@Component({
  selector: 'app-goal-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <div class="create-card animate-fade-in-up" *ngIf="goal">
        <div class="create-header">
          <h1>Edit Goal</h1>
          <p>Update goal details (duration cannot be changed)</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline">
            <mat-label>Goal Title</mat-label>
            <input matInput formControlName="title" id="edit-goal-title">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3" id="edit-goal-desc"></textarea>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status" id="edit-goal-status">
              <mat-option value="NOT_STARTED">Not Started</mat-option>
              <mat-option value="IN_PROGRESS">In Progress</mat-option>
              <mat-option value="COMPLETED">Completed</mat-option>
              <mat-option value="ARCHIVED">Archived</mat-option>
            </mat-select>
          </mat-form-field>

          <div class="locked-info">
            <span class="material-icons-outlined">lock</span>
            <span>Duration: {{ goal.durationValue }} {{ goal.durationUnit | lowercase }} (locked)</span>
          </div>

          <div class="form-actions">
            <button type="button" class="gf-btn gf-btn-ghost" (click)="cancel()">Cancel</button>
            <button type="submit" class="gf-btn gf-btn-primary" [disabled]="loading || form.invalid" id="edit-goal-submit">
              {{ loading ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .create-card { max-width: 560px; margin: 0 auto; padding: 40px; background: var(--bg-card); backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: var(--radius-xl); }
    .create-header { margin-bottom: 32px; }
    .create-header h1 { font-size: 1.5rem; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .create-header p { color: var(--text-muted); margin-top: 4px; font-size: 0.875rem; }
    form { display: flex; flex-direction: column; gap: 4px; }
    .locked-info { display: flex; align-items: center; gap: 8px; padding: 12px 16px; background: rgba(251, 191, 36, 0.08); border-radius: var(--radius-sm); color: var(--warning); font-size: 0.8rem; margin: 8px 0 16px; }
    .locked-info .material-icons-outlined { font-size: 18px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    ::ng-deep .mat-mdc-form-field .mdc-text-field--outlined { background: var(--bg-glass) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-floating-label, ::ng-deep .mat-mdc-form-field .mat-mdc-input-element { color: var(--text-primary) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-notched-outline__leading, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__trailing, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__notch { border-color: var(--border) !important; }
    ::ng-deep .mat-mdc-select-value { color: var(--text-primary) !important; }
  `]
})
export class GoalEditComponent implements OnInit {
  goal: Goal | null = null;
  form!: FormGroup;
  loading = false;

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router, private goalService: GoalService) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.goalService.getGoal(id).subscribe(g => {
      this.goal = g;
      this.form = this.fb.group({
        title: [g.title, Validators.required],
        description: [g.description],
        status: [g.status, Validators.required]
      });
    });
  }

  onSubmit() {
    if (!this.goal || this.form.invalid) return;
    this.loading = true;
    this.goalService.updateGoal(this.goal.id, this.form.value).subscribe({
      next: () => this.router.navigate(['/goals', this.goal!.id]),
      error: () => this.loading = false
    });
  }

  cancel() { this.router.navigate(['/goals', this.goal?.id]); }
}
