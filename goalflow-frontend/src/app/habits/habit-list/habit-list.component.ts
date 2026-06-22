import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { HabitService } from '../../core/services/habit.service';
import { GoalService } from '../../core/services/goal.service';
import { Habit, Goal, HabitLog } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-habit-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatChipsModule, MatDialogModule],
  template: `
    <div class="page-container">
      <!-- Header -->
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <a routerLink="/goals">Goals</a>
            <span class="material-icons-outlined">chevron_right</span>
            <a [routerLink]="['/goals', goalId]">{{ goal?.title }}</a>
            <span class="material-icons-outlined">chevron_right</span>
            <span>Habits</span>
          </div>
          <h1 class="page-title">Habits</h1>
        </div>
        <button class="gf-btn gf-btn-primary" (click)="showCreateForm = !showCreateForm" id="add-habit-btn">
          <span class="material-icons-outlined">{{ showCreateForm ? 'close' : 'add' }}</span>
          {{ showCreateForm ? 'Cancel' : 'Add Habit' }}
        </button>
      </div>

      <!-- Create Form -->
      <div *ngIf="showCreateForm" class="create-form gf-card animate-fade-in-up">
        <h3>New Habit</h3>
        <form [formGroup]="createForm" (ngSubmit)="createHabit()">
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Habit Title</mat-label>
              <input matInput formControlName="title" placeholder="e.g., Study 1 hour" id="habit-title">
            </mat-form-field>
          </div>
          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="2" id="habit-desc"></textarea>
          </mat-form-field>
          <div class="form-row">
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Frequency</mat-label>
              <mat-select formControlName="frequencyType" id="habit-frequency">
                <mat-option value="DAILY">Daily</mat-option>
                <mat-option value="WEEKLY">Weekly</mat-option>
                <mat-option value="MONTHLY">Monthly</mat-option>
                <mat-option value="CUSTOM">Custom</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline" class="flex-1">
              <mat-label>Target per period</mat-label>
              <input matInput type="number" formControlName="targetPerPeriod" min="1" id="habit-target">
            </mat-form-field>
          </div>
          
          <div class="form-actions">
            <button type="submit" class="gf-btn gf-btn-primary" [disabled]="createForm.invalid" id="habit-submit">Create</button>
          </div>
        </form>
      </div>

      <!-- Empty State -->
      <div *ngIf="habits.length === 0 && !showCreateForm" class="empty-state animate-fade-in-up">
        <span class="material-icons-outlined" style="font-size: 56px; color: var(--text-muted); opacity: 0.3;">checklist</span>
        <h3>No habits yet</h3>
        <p>Add habits to start tracking your daily progress</p>
      </div>

      <!-- Habits List -->
      <div class="habits-container">
        <div *ngFor="let habit of habits; let i = index" class="habit-card gf-card animate-fade-in-up" [style.animation-delay]="(i * 60) + 'ms'">
          <div class="habit-header">
            <div>
              <h3>{{ habit.title }}</h3>
              <p class="habit-meta">{{ habit.frequencyType | lowercase }} · {{ habit.targetPerPeriod }}x per period</p>
            </div>
            <div class="habit-actions">
              <button *ngIf="habit.editableCount > 0" class="gf-btn gf-btn-ghost small" (click)="startEdit(habit)">
                <span class="material-icons-outlined">edit</span>
              </button>
              <span *ngIf="habit.editableCount === 0" class="edit-locked" title="Editing locked">
                <span class="material-icons-outlined">lock</span>
              </span>
              <button class="gf-btn gf-btn-ghost small" (click)="deleteHabit(habit)">
                <span class="material-icons-outlined">delete</span>
              </button>
            </div>
          </div>

          <p *ngIf="habit.description" class="habit-description">{{ habit.description }}</p>

          <!-- Edit Form (inline) -->
          <div *ngIf="editingHabitId === habit.id" class="edit-form animate-fade-in">
            <form [formGroup]="editForm" (ngSubmit)="saveEdit(habit)">
              <mat-form-field appearance="outline">
                <mat-label>Title</mat-label>
                <input matInput formControlName="title">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="2"></textarea>
              </mat-form-field>
              <div class="edit-actions">
                <button type="button" class="gf-btn gf-btn-ghost small" (click)="editingHabitId = null">Cancel</button>
                <button type="submit" class="gf-btn gf-btn-primary small">Save (1-time edit)</button>
              </div>
            </form>
          </div>

          <!-- Stats Row -->
          <div class="habit-stats">
            <div class="stat">
              <span class="stat-value">{{ habit.completionPercentage }}%</span>
              <span class="stat-label">Completion</span>
            </div>
            <div class="stat">
              <span class="stat-value">🔥 {{ habit.currentStreak }}</span>
              <span class="stat-label">Streak</span>
            </div>
          </div>

          <!-- Quick Log -->
          <div class="quick-log">
            <span class="log-label">Log Today:</span>
            <button class="log-btn done" (click)="logToday(habit, true)" [class.active]="todayLogs[habit.id] === true">
              <span class="material-icons-outlined">check_circle</span> Done
            </button>
            <button class="log-btn missed" (click)="logToday(habit, false)" [class.active]="todayLogs[habit.id] === false">
              <span class="material-icons-outlined">cancel</span> Missed
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .breadcrumb { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 8px; }
    .breadcrumb a { color: var(--text-muted); } .breadcrumb a:hover { color: var(--accent-primary); }
    .breadcrumb .material-icons-outlined { font-size: 16px; }

    .create-form { margin-bottom: 24px; }
    .create-form h3 { margin-bottom: 16px; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .form-row { display: flex; gap: 12px; }
    .flex-1 { flex: 1; }
    .form-actions { display: flex; justify-content: flex-end; }

    .empty-state { text-align: center; padding: 60px 20px; }
    .empty-state h3 { margin-top: 12px; }
    .empty-state p { color: var(--text-muted); margin-top: 4px; }

    .habits-container { display: flex; flex-direction: column; gap: 16px; }
    .habit-card { padding: 20px 24px; }
    .habit-card:hover { transform: none; }
    .habit-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .habit-header h3 { font-size: 1.05rem; }
    .habit-meta { font-size: 0.8rem; color: var(--text-muted); margin-top: 2px; }
    .habit-description { font-size: 0.85rem; color: var(--text-secondary); margin: 8px 0; }
    .habit-actions { display: flex; gap: 4px; }
    .small { padding: 6px 12px; font-size: 0.8rem; }
    .small .material-icons-outlined { font-size: 16px; }
    .edit-locked { color: var(--text-muted); display: flex; align-items: center; padding: 6px; }
    .edit-locked .material-icons-outlined { font-size: 16px; }

    .edit-form { margin: 12px 0; padding: 16px; background: var(--bg-glass); border-radius: var(--radius-md); border: 1px solid var(--border); }
    .edit-actions { display: flex; justify-content: flex-end; gap: 8px; }

    .habit-stats { display: flex; gap: 24px; margin: 12px 0; padding: 12px 0; border-top: 1px solid var(--border); }
    .stat { display: flex; flex-direction: column; }
    .stat-value { font-size: 1rem; font-weight: 700; color: var(--accent-primary); }
    .stat-label { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }

    .quick-log { display: flex; align-items: center; gap: 8px; padding-top: 12px; border-top: 1px solid var(--border); }
    .log-label { font-size: 0.8rem; color: var(--text-muted); margin-right: 4px; }
    .log-btn { display: flex; align-items: center; gap: 4px; padding: 6px 14px; border-radius: 20px; border: 1px solid var(--border); background: var(--bg-glass); color: var(--text-secondary); font-size: 0.8rem; cursor: pointer; transition: var(--transition); font-family: var(--font-family); }
    .log-btn .material-icons-outlined { font-size: 16px; }
    .log-btn.done:hover, .log-btn.done.active { background: var(--success-bg); border-color: var(--success); color: var(--success); }
    .log-btn.missed:hover, .log-btn.missed.active { background: var(--danger-bg); border-color: var(--danger); color: var(--danger); }

    ::ng-deep .mat-mdc-form-field .mdc-text-field--outlined { background: var(--bg-glass) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-floating-label, ::ng-deep .mat-mdc-form-field .mat-mdc-input-element { color: var(--text-primary) !important; }
    ::ng-deep .mat-mdc-form-field .mdc-notched-outline__leading, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__trailing, ::ng-deep .mat-mdc-form-field .mdc-notched-outline__notch { border-color: var(--border) !important; }
    ::ng-deep .mat-mdc-select-value { color: var(--text-primary) !important; }
  `]
})
export class HabitListComponent implements OnInit {
  goalId!: number;
  goal: Goal | null = null;
  habits: Habit[] = [];
  showCreateForm = false;
  editingHabitId: number | null = null;
  todayLogs: Record<number, boolean | null> = {};

  createForm: FormGroup;
  editForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private habitService: HabitService,
    private goalService: GoalService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.createForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      frequencyType: ['DAILY', Validators.required],
      targetPerPeriod: [1, [Validators.required, Validators.min(1)]]
    });
    this.editForm = this.fb.group({ title: [''], description: [''] });
  }

  ngOnInit() {
    this.goalId = Number(this.route.snapshot.paramMap.get('id'));
    this.goalService.getGoal(this.goalId).subscribe(g => this.goal = g);
    this.loadHabits();
  }

  loadHabits() {
    this.habitService.getHabits(this.goalId).subscribe(h => this.habits = h);
  }

  createHabit() {
    if (this.createForm.invalid) return;
    const request = { ...this.createForm.value, goalId: this.goalId };
    this.habitService.createHabit(request).subscribe({
      next: () => {
        this.showCreateForm = false;
        this.createForm.reset({ frequencyType: 'DAILY', targetPerPeriod: 1 });
        this.loadHabits();
        this.snackBar.open('Habit created!', 'OK', { duration: 3000 });
      }
    });
  }

  startEdit(habit: Habit) {
    this.editingHabitId = habit.id;
    this.editForm.patchValue({ title: habit.title, description: habit.description });
  }

  saveEdit(habit: Habit) {
    this.habitService.updateHabit(habit.id, this.editForm.value).subscribe({
      next: () => {
        this.editingHabitId = null;
        this.loadHabits();
        this.snackBar.open('Habit updated (no more edits allowed)', 'OK', { duration: 3000 });
      }
    });
  }

  deleteHabit(habit: Habit) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'dark-dialog-panel',
      data: {
        title: 'Delete Habit',
        message: `Are you sure you want to delete the habit <strong>${habit.title}</strong>?<br><br>This will remove all associated logs and cannot be undone.`,
        confirmText: 'Delete',
        isDanger: true
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.habitService.deleteHabit(habit.id).subscribe(() => {
          this.habits = this.habits.filter(h => h.id !== habit.id);
        });
      }
    });
  }

  logToday(habit: Habit, completed: boolean) {
    const today = new Date().toISOString().split('T')[0];
    this.habitService.logHabit(habit.id, { logDate: today, completed, notes: '' }).subscribe({
      next: () => {
        this.todayLogs[habit.id] = completed;
        this.loadHabits();
        this.snackBar.open(completed ? '✓ Marked as done!' : '✗ Marked as missed', 'OK', { duration: 2000 });
      }
    });
  }
}
