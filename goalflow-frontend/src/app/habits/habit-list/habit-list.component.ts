import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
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
        <button *ngIf="!showCreateForm" class="gf-btn gf-btn-primary" (click)="showCreateForm = true" id="add-habit-btn">
          <span class="material-icons-outlined">add</span>
          Add Habit
        </button>
      </div>

      <!-- Create Form -->
      <div *ngIf="showCreateForm" class="create-form gf-card animate-fade-in-up" style="padding: 24px; border-radius: 16px;">
        <!-- Header -->
        <div class="create-header" style="display: flex; gap: 16px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.05);">
          <div class="header-icon" style="width: 48px; height: 48px; border-radius: 12px; background: rgba(99,102,241,0.1); color: var(--accent-primary); display: flex; align-items: center; justify-content: center;">
            <span class="material-icons-outlined">add_task</span>
          </div>
          <div>
            <h2 style="margin: 0 0 4px 0; font-size: 1.25rem;">Create New Habit</h2>
            <p style="margin: 0; color: var(--text-muted); font-size: 0.9rem;">Define a daily or weekly routine</p>
          </div>
        </div>

        <form [formGroup]="createForm" (ngSubmit)="createHabit()">
          <!-- Section 1: Basic Info -->
          <div class="form-section">
            <div class="section-label">
              <span class="material-icons-outlined">edit_note</span>
              Basic Information
            </div>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Habit Title</mat-label>
              <input matInput formControlName="title" placeholder="e.g., Study 1 hour" id="habit-title">
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="2" id="habit-desc"></textarea>
            </mat-form-field>
          </div>

          <!-- Section 2: Icon Selection -->
          <div class="form-section">
            <div class="section-label">
              <span class="material-icons-outlined">emoji_emotions</span>
              Habit Icon
            </div>
            <div class="icon-grid">
              <button type="button" *ngFor="let ic of availableIcons" 
                      (click)="createForm.get('icon')?.setValue(ic)"
                      [class.selected]="createForm.get('icon')?.value === ic"
                      class="icon-btn">
                <span class="material-icons-outlined">{{ ic }}</span>
              </button>
            </div>
          </div>

          <!-- Section 3: Frequency -->
          <div class="form-section">
            <div class="section-label">
              <span class="material-icons-outlined">event_repeat</span>
              Frequency & Target
            </div>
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
          </div>
          
          <!-- Attendance Windows (if HABIT level) -->
          <div *ngIf="goal?.attendanceLevel === 'HABIT'" class="form-section" formArrayName="attendanceWindows">
            <div class="section-label-row">
              <div class="section-label" style="display: flex; align-items: center; gap: 8px; font-size: 0.88rem; font-weight: 600; margin-bottom: 8px;">
                <span class="material-icons-outlined" style="font-size: 18px; color: var(--accent-primary);">schedule</span>
                Attendance Windows
              </div>
              <button type="button" class="add-window-btn" (click)="addWindow()" [disabled]="windows.length >= 5" style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; background: rgba(99,102,241,0.08); border: 1px solid rgba(99,102,241,0.2); color: var(--accent-primary); font-size: 0.75rem; cursor: pointer;">
                <span class="material-icons-outlined" style="font-size: 14px;">add</span> Add Window
              </button>
            </div>
            
            <div class="windows-empty" *ngIf="windows.length === 0" style="padding: 10px; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.08); border-radius: 8px; color: var(--text-muted); font-size: 0.8rem; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
              <span class="material-icons-outlined" style="opacity: 0.5;">timer_off</span> No windows — can be logged anytime
            </div>
            
            <div *ngFor="let window of windows.controls; let i = index" [formGroupName]="i" style="display: flex; gap: 10px; align-items: center; margin-bottom: 8px;">
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>Start</mat-label>
                <input matInput type="time" formControlName="startTime" required>
              </mat-form-field>
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>End</mat-label>
                <input matInput type="time" formControlName="endTime" required>
              </mat-form-field>
              <button type="button" (click)="removeWindow(i)" style="background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.15); color: #f87171; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                <span class="material-icons-outlined" style="font-size: 16px;">close</span>
              </button>
            </div>
          </div>
          
          <div class="form-actions">
            <button type="button" class="gf-btn gf-btn-ghost" (click)="showCreateForm = false">Cancel</button>
            <button type="submit" class="gf-btn gf-btn-primary" [disabled]="createForm.invalid" id="habit-submit" style="display: inline-flex; align-items: center; gap: 8px;">
              <span class="material-icons-outlined">add_task</span>
              Create Habit
            </button>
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
            <div style="display: flex; gap: 12px; align-items: center;">
              <div class="habit-icon-display" style="width: 40px; height: 40px; border-radius: 10px; background: rgba(99,102,241,0.1); color: var(--accent-primary); display: flex; align-items: center; justify-content: center;">
                <span class="material-icons-outlined">{{ habit.icon || 'task_alt' }}</span>
              </div>
              <div>
                <h3 style="margin: 0 0 4px 0;">{{ habit.title }}</h3>
                <p class="habit-meta" style="margin: 0;">{{ habit.frequencyType | lowercase }} · {{ habit.targetPerPeriod }}x per period</p>
              </div>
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

    .create-form { max-width: 680px; margin: 0 auto 24px auto; }
    .create-form h3 { margin-bottom: 16px; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .form-section { margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.04); }
    .form-section:last-of-type { border-bottom: none; margin-bottom: 8px; padding-bottom: 0; }
    .section-label { display: flex; align-items: center; gap: 8px; font-size: 0.88rem; font-weight: 600; color: var(--text-primary); margin-bottom: 16px; }
    .section-label .material-icons-outlined { font-size: 18px; color: var(--accent-primary); }
    .full-width { width: 100%; }
    .form-row { display: flex; gap: 14px; }
    .flex-1 { flex: 1; }
    .form-actions { display: flex; justify-content: center; gap: 16px; margin-top: 24px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.04); }

    .empty-state { text-align: center; padding: 60px 20px; }
    .empty-state h3 { margin-top: 12px; }
    .empty-state p { color: var(--text-muted); margin-top: 4px; }

    .habits-container { display: flex; flex-direction: column; gap: 16px; }
    .habit-card { padding: 20px 24px; }
    .habit-card:hover { transform: none; }
    .habit-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
    .habit-header h3 { margin: 0 0 4px 0; font-size: 1.1rem; }
    .habit-meta { margin: 0; font-size: 0.85rem; color: var(--text-muted); }
    .habit-description { font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 16px; }
    
    .icon-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .icon-btn {
      width: 44px; height: 44px; border-radius: 10px;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.02);
      color: var(--text-primary); cursor: pointer;
      display: flex; align-items: center; justify-content: center; transition: all 0.2s;
    }
    .icon-btn:hover { background: rgba(255,255,255,0.05); }
    .icon-btn.selected { 
      background: rgba(99,102,241,0.1); 
      border-color: var(--accent-primary); 
      color: var(--accent-primary); 
    }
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

  availableIcons = [
    'task_alt', 'directions_run', 'fitness_center', 'menu_book', 'self_improvement',
    'water_drop', 'local_dining', 'bedtime', 'psychology', 'savings',
    'music_note', 'brush', 'language', 'code', 'build',
    'shopping_cart', 'flight_takeoff', 'pets', 'eco', 'medication',
    'sports_esports', 'palette', 'camera_alt', 'directions_bike', 'pool'
  ];

  constructor(
    private route: ActivatedRoute,
    private habitService: HabitService,
    private goalService: GoalService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.createForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      frequencyType: ['DAILY', Validators.required],
      targetPerPeriod: [1, [Validators.required, Validators.min(1)]],
      icon: ['task_alt'],
      attendanceWindows: this.fb.array([])
    });
    this.editForm = this.fb.group({ title: [''], description: [''] });
  }

  get windows() {
    return this.createForm.get('attendanceWindows') as FormArray;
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
        this.createForm.reset({ frequencyType: 'DAILY', targetPerPeriod: 1, icon: 'task_alt' });
        while (this.windows.length) {
          this.windows.removeAt(0);
        }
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
