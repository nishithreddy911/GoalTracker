import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartEvent, ActiveElement } from 'chart.js';
import { GoalService } from '../../core/services/goal.service';
import { Goal, GoalStatus } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-goal-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatButtonModule, MatIconModule, MatChipsModule, MatProgressSpinnerModule, MatMenuModule, BaseChartDirective, MatDialogModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">My Goals</h1>
          <p class="page-subtitle">Track your progress and build better habits</p>
        </div>
        <a routerLink="/goals/create" class="gf-btn gf-btn-primary" id="create-goal-btn">
          <span class="material-icons-outlined">add</span>
          New Goal
        </a>
      </div>

      <!-- ====== OVERVIEW DASHBOARD ====== -->
      <div class="overview-section animate-fade-in-up" *ngIf="allGoals.length > 0">
        <div class="overview-grid">
          <!-- Pie Chart Card -->
          <div class="overview-card pie-card gf-card" id="goals-pie-chart">
            <h3 class="overview-card-title">
              <span class="material-icons-outlined">pie_chart</span>
              Goal Distribution
            </h3>
            <div class="pie-wrap">
              <canvas baseChart
                      [data]="pieData"
                      [options]="pieOptions"
                      type="doughnut"
                      (chartClick)="onPieClick($event)">
              </canvas>
            </div>
            <div class="pie-legend">
              <button *ngFor="let item of legendItems"
                      class="legend-item"
                      [class.active]="activeStatus === item.status"
                      [class.dimmed]="activeStatus !== null && activeStatus !== item.status"
                      (click)="filterByStatus(item.status)"
                      [attr.id]="'legend-' + (item.status || 'all')">
                <span class="legend-dot" [style.background]="item.color"></span>
                <span class="legend-label">{{ item.label }}</span>
                <span class="legend-count">{{ item.count }}</span>
              </button>
            </div>
          </div>

          <!-- Summary Stats Cards -->
          <div class="stats-column">
            <div class="stat-card gf-card" id="stat-total">
              <div class="stat-icon-box total-box">
                <span class="material-icons-outlined">flag</span>
              </div>
              <div class="stat-detail">
                <span class="stat-number">{{ allGoals.length }}</span>
                <span class="stat-label">Total Goals</span>
              </div>
            </div>
            <div class="stat-card gf-card" id="stat-active">
              <div class="stat-icon-box active-box">
                <span class="material-icons-outlined">trending_up</span>
              </div>
              <div class="stat-detail">
                <span class="stat-number">{{ statusCounts['IN_PROGRESS'] || 0 }}</span>
                <span class="stat-label">In Progress</span>
              </div>
            </div>
            <div class="stat-card gf-card" id="stat-completed">
              <div class="stat-icon-box completed-box">
                <span class="material-icons-outlined">check_circle</span>
              </div>
              <div class="stat-detail">
                <span class="stat-number">{{ statusCounts['COMPLETED'] || 0 }}</span>
                <span class="stat-label">Completed</span>
              </div>
            </div>
            <div class="stat-card gf-card clickable" id="stat-avg-progress"
                 (click)="filterByStatus(null)">
              <div class="stat-icon-box avg-box">
                <span class="material-icons-outlined">speed</span>
              </div>
              <div class="stat-detail">
                <span class="stat-number">{{ avgProgress }}<small>%</small></span>
                <span class="stat-label">Avg. Progress</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Active filter indicator -->
        <div class="active-filter-bar" *ngIf="activeStatus !== null">
          <span class="filter-indicator">
            <span class="material-icons-outlined">filter_list</span>
            Showing: <strong>{{ formatStatus(activeStatus) }}</strong> goals
          </span>
          <button class="gf-btn gf-btn-ghost clear-filter-btn" (click)="filterByStatus(null)" id="clear-filter-btn">
            <span class="material-icons-outlined">close</span> Show All
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters">
        <div class="search-box">
          <span class="material-icons-outlined">search</span>
          <input type="text" [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="Search goals..." class="gf-input" id="goal-search">
        </div>
        <div class="filter-chips">
          <button *ngFor="let s of statuses" (click)="filterByStatus(s.value)"
                  [class.active]="activeStatus === s.value" class="chip" [attr.id]="'filter-' + s.value">
            {{ s.label }}
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="loading-state">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <!-- Empty state -->
      <div *ngIf="!loading && goals.length === 0 && allGoals.length === 0" class="empty-state animate-fade-in-up">
        <span class="material-icons-outlined empty-icon">flag</span>
        <h3>No goals yet</h3>
        <p>Create your first goal to start tracking habits</p>
        <a routerLink="/goals/create" class="gf-btn gf-btn-primary">Create Goal</a>
      </div>

      <!-- Filtered empty state -->
      <div *ngIf="!loading && goals.length === 0 && allGoals.length > 0" class="empty-state animate-fade-in-up">
        <span class="material-icons-outlined empty-icon">filter_list_off</span>
        <h3>No matching goals</h3>
        <p>No goals found with the current filter</p>
        <button class="gf-btn gf-btn-primary" (click)="filterByStatus(null)">Show All Goals</button>
      </div>

      <!-- Goals Grid -->
      <div class="goals-grid" *ngIf="!loading && goals.length > 0">
        <div *ngFor="let goal of goals; let i = index" class="goal-card gf-card animate-fade-in-up" [style.animation-delay]="(i * 80) + 'ms'">
          <div class="goal-card-inner">
            <a [routerLink]="['/goals', goal.id]" class="card-main-link">

              <!-- Header: title | status | ⋮ all on same line -->
              <div class="card-header-row">
                <h3 class="card-main-title">{{ goal.title }}</h3>
                <span class="gf-badge" [ngClass]="getStatusBadgeClass(goal.status)">
                  <span class="material-icons-outlined badge-icon" style="font-size:13px;margin-right:3px;vertical-align:middle">{{ getStatusIcon(goal.status) }}</span>
                  {{ formatStatus(goal.status) }}
                </span>
                <button mat-icon-button [matMenuTriggerFor]="goalMenu" class="header-menu-btn" (click)="$event.preventDefault(); $event.stopPropagation()">
                  <mat-icon fontSet="material-icons-outlined">more_vert</mat-icon>
                </button>
                <mat-menu #goalMenu="matMenu">
                  <a mat-menu-item [routerLink]="['/goals', goal.id, 'dashboard']">
                    <mat-icon fontSet="material-icons-outlined">dashboard</mat-icon> Dashboard
                  </a>
                  <a mat-menu-item [routerLink]="['/goals', goal.id, 'edit']">
                    <mat-icon fontSet="material-icons-outlined">edit</mat-icon> Edit
                  </a>
                  <a mat-menu-item [routerLink]="['/goals', goal.id, 'habits']">
                    <mat-icon fontSet="material-icons-outlined">checklist</mat-icon> Habits
                  </a>
                  <button mat-menu-item (click)="archiveGoal(goal)" *ngIf="goal.status !== 'ARCHIVED'">
                    <mat-icon fontSet="material-icons-outlined">archive</mat-icon> Archive
                  </button>
                  <button mat-menu-item (click)="deleteGoal(goal)" class="danger-item">
                    <mat-icon fontSet="material-icons-outlined">delete</mat-icon> Delete
                  </button>
                </mat-menu>
              </div>

              <!-- 3-col meta row -->
              <div class="card-meta-row">
                <div class="meta-block">
                  <span class="meta-label">Duration</span>
                  <span class="meta-val">{{ goal.durationValue }} {{ goal.durationUnit | lowercase }}</span>
                </div>
                <div class="meta-divider"></div>
                <div class="meta-block">
                  <span class="meta-label">Habits</span>
                  <span class="meta-val">{{ goal.habitCount }}</span>
                </div>
                <div class="meta-divider"></div>
                <div class="meta-block">
                  <span class="meta-label">Ends</span>
                  <span class="meta-val">{{ goal.endDate | date:'MMM d, y' }}</span>
                </div>
              </div>

              <!-- Horizontal glow progress bar -->
              <div class="prog-bar-wrap">
                <div class="prog-bar-track">
                  <div class="prog-bar-fill"
                    [style.width.%]="getDaysElapsedPct(goal.startDate, goal.endDate)"
                    [style.opacity]="0.5 + (getDaysElapsedPct(goal.startDate, goal.endDate) / 200)"
                    [style.box-shadow]="getProgressGlow(getDaysElapsedPct(goal.startDate, goal.endDate))">
                  </div>
                </div>
                <div class="prog-bar-labels">
                  <span class="prog-days-left">{{ getDaysLeft(goal.endDate) }} days left</span>
                  <span class="prog-pct">{{ getDaysElapsedPct(goal.startDate, goal.endDate) }}%</span>
                </div>
              </div>

            </a>
          </div>
        </div>
      </div>

      <!-- Load More -->
      <div *ngIf="!loading && !lastPage" class="load-more">
        <button class="gf-btn gf-btn-ghost" (click)="loadMore()">Load More</button>
      </div>
    </div>
  `,
  styles: [`
    .page-subtitle { color: var(--text-muted); margin-top: 4px; font-size: 0.9rem; }

    /* ========== OVERVIEW SECTION ========== */
    .overview-section { margin-bottom: 28px; }
    .overview-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 20px;
    }

    /* Pie Chart Card */
    .pie-card { display: flex; flex-direction: column; padding: 24px; }
    .pie-card:hover { transform: none; }
    .overview-card-title {
      display: flex; align-items: center; gap: 8px;
      font-size: 1rem; font-weight: 600; margin-bottom: 16px;
      color: var(--text-primary);
    }
    .overview-card-title .material-icons-outlined { font-size: 20px; color: var(--accent-primary); }
    .pie-wrap {
      width: 100%; max-width: 220px; margin: 0 auto 16px;
      aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
    }

    /* Pie Legend */
    .pie-legend { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
    .legend-item {
      display: flex; align-items: center; gap: 6px;
      padding: 6px 12px; border-radius: 20px;
      border: 1px solid var(--border); background: rgba(255,255,255,0.02);
      font-family: var(--font-family); font-size: 0.78rem;
      color: var(--text-secondary); cursor: pointer;
      transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
    }
    .legend-item:hover {
      border-color: var(--accent-primary); background: rgba(99,102,241,0.06);
      color: var(--text-primary);
    }
    .legend-item.active {
      border-color: var(--accent-primary); background: rgba(99,102,241,0.12);
      color: var(--accent-primary); font-weight: 600;
      box-shadow: 0 0 12px rgba(99,102,241,0.1);
    }
    .legend-item.dimmed { opacity: 0.45; }
    .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .legend-label { font-weight: 500; }
    .legend-count {
      background: rgba(255,255,255,0.06); padding: 1px 7px;
      border-radius: 10px; font-size: 0.72rem; font-weight: 700;
      color: var(--text-muted);
    }

    /* Stats Column */
    .stats-column {
      display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
    }
    .stat-card {
      display: flex; align-items: center; gap: 14px;
      padding: 20px 22px; transition: var(--transition);
    }
    .stat-card:hover { transform: none; }
    .stat-card.clickable { cursor: pointer; }
    .stat-card.clickable:hover { border-color: var(--accent-primary); }
    .stat-icon-box {
      width: 48px; height: 48px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .stat-icon-box .material-icons-outlined { font-size: 22px; }
    .total-box { background: rgba(129,140,248,0.1); color: #818cf8; }
    .active-box { background: rgba(96,165,250,0.1); color: #60a5fa; }
    .completed-box { background: rgba(52,211,153,0.1); color: #34d399; }
    .avg-box { background: rgba(251,191,36,0.1); color: #fbbf24; }
    .stat-detail { display: flex; flex-direction: column; }
    .stat-number { font-size: 1.5rem; font-weight: 800; line-height: 1.1; }
    .stat-number small { font-size: 0.8rem; font-weight: 600; }
    .stat-label { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; font-weight: 500; }

    /* Active Filter Bar */
    .active-filter-bar {
      display: flex; align-items: center; justify-content: space-between;
      margin-top: 16px; padding: 10px 16px;
      background: rgba(99,102,241,0.06); border: 1px solid rgba(99,102,241,0.15);
      border-radius: var(--radius-sm);
    }
    .filter-indicator {
      display: flex; align-items: center; gap: 6px;
      font-size: 0.82rem; color: var(--text-secondary);
    }
    .filter-indicator .material-icons-outlined { font-size: 16px; color: var(--accent-primary); }
    .filter-indicator strong { color: var(--accent-primary); }
    .clear-filter-btn { padding: 5px 12px; font-size: 0.78rem; }

    /* ========== EXISTING STYLES ========== */
    .filters { display: flex; gap: 16px; margin-bottom: 28px; align-items: center; flex-wrap: wrap; }
    .search-box { display: flex; align-items: center; gap: 8px; background: var(--bg-glass); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0 12px; flex: 1; max-width: 400px; }
    .search-box .material-icons-outlined { color: var(--text-muted); font-size: 20px; }
    .search-box .gf-input { border: none; background: none; padding: 10px 0; }
    .search-box .gf-input:focus { box-shadow: none; }

    .filter-chips { display: flex; gap: 8px; }
    .chip { padding: 6px 14px; border-radius: 20px; border: 1px solid var(--border); background: var(--bg-glass); color: var(--text-secondary); font-size: 0.8rem; font-weight: 500; cursor: pointer; transition: var(--transition); font-family: var(--font-family); }
    .chip:hover { border-color: var(--accent-primary); color: var(--accent-primary); }
    .chip.active { background: rgba(99, 102, 241, 0.15); border-color: var(--accent-primary); color: var(--accent-primary); }

    .loading-state { display: flex; justify-content: center; padding: 80px; }

    .empty-state { text-align: center; padding: 80px 20px; }
    .empty-icon { font-size: 64px; color: var(--text-muted); opacity: 0.3; }
    .empty-state h3 { margin-top: 16px; }
    .empty-state p { color: var(--text-muted); margin: 8px 0 24px; }

    .goals-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }

    .goal-card { padding: 0; overflow: hidden; position: relative; }
    .goal-card-inner { position: relative; display: block; }

    .card-main-link {
      display: flex; flex-direction: column; gap: 0;
      padding: 20px;
      text-decoration: none; color: inherit;
      transition: background 0.2s ease;
    }
    .card-main-link:hover { background: rgba(255,255,255,0.015); }

    /* Header: title + badge */
    .card-header-row {
      display: flex; align-items: center; justify-content: space-between;
      gap: 10px; margin-bottom: 16px;
    }
    .card-main-title {
      font-size: 1.15rem; font-weight: 700; margin: 0;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      color: var(--text-primary); letter-spacing: -0.2px; line-height: 1.3;
      flex: 1; min-width: 0;
    }
    .card-header-row .gf-badge { flex-shrink: 0; white-space: nowrap; }

    /* Inline menu button in header row */
    .header-menu-btn {
      flex-shrink: 0;
      width: 32px !important; height: 32px !important;
      line-height: 32px !important;
      opacity: 0.4;
      transition: var(--transition);
      margin-left: 2px;
      color: var(--text-secondary);
    }
    .goal-card:hover .header-menu-btn { opacity: 1; }
    .card-meta-row {
      display: flex; align-items: center; gap: 0;
      margin-bottom: 20px;
    }
    .meta-block {
      display: flex; flex-direction: column; gap: 3px;
      flex: 1;
    }
    .meta-label { font-size: 0.68rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
    .meta-val { font-size: 0.9rem; font-weight: 600; color: var(--text-primary); }
    .meta-divider {
      width: 1px; height: 32px; background: rgba(255,255,255,0.06); margin: 0 16px;
      flex-shrink: 0;
    }

    /* Progress bar */
    .prog-bar-wrap { display: flex; flex-direction: column; gap: 6px; }
    .prog-bar-track {
      width: 100%; height: 6px; border-radius: 99px;
      background: rgba(255,255,255,0.06);
      overflow: hidden;
    }
    .prog-bar-fill {
      height: 100%; border-radius: 99px;
      background: linear-gradient(90deg, #4f46e5 0%, #818cf8 50%, #c084fc 100%);
      transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.4s ease;
      min-width: 4px;
    }
    .prog-bar-labels {
      display: flex; justify-content: space-between; align-items: center;
    }
    .prog-days-left { font-size: 0.72rem; color: var(--text-muted); }
    .prog-pct { font-size: 0.72rem; font-weight: 700; color: #818cf8; }


    .load-more { text-align: center; margin-top: 32px; }

    .danger-item { color: var(--danger) !important; }

    /* ========== RESPONSIVE ========== */
    @media (max-width: 1024px) {
      .overview-grid { grid-template-columns: 1fr; }
      .stats-column { grid-template-columns: 1fr 1fr; }
      .goals-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .stats-column { grid-template-columns: 1fr; }
      .pie-legend { flex-direction: column; align-items: stretch; }
      .goals-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class GoalListComponent implements OnInit {
  allGoals: Goal[] = [];    // all goals for the pie chart (fetched once)
  goals: Goal[] = [];       // displayed goals (paginated/filtered)
  loading = true;
  searchQuery = '';
  activeStatus: GoalStatus | null = null;
  page = 0;
  lastPage = false;
  circumference = 2 * Math.PI * 23;

  // Status counts for pie chart
  statusCounts: Record<string, number> = {};
  avgProgress = 0;

  // Pie chart
  pieData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  pieOptions: ChartConfiguration<'doughnut'>['options'] = {};

  // Legend
  legendItems: { label: string; status: GoalStatus | null; color: string; count: number }[] = [];

  private statusColors: Record<string, string> = {
    UPCOMING: '#eab308',    // Yellow
    NOT_STARTED: '#64748b',
    IN_PROGRESS: '#3b82f6', // Attractive Blue
    COMPLETED: '#34d399',   // Green
    ARCHIVED: '#9ca3af'     // Gray
  };

  statuses = [
    { label: 'All', value: null as GoalStatus | null },
    { label: 'Upcoming', value: 'UPCOMING' as GoalStatus },
    { label: 'Active', value: 'IN_PROGRESS' as GoalStatus },
    { label: 'Completed', value: 'COMPLETED' as GoalStatus },
    { label: 'Cancelled', value: 'ARCHIVED' as GoalStatus }
  ];

  constructor(private goalService: GoalService, private dialog: MatDialog) {}

  ngOnInit() {
    this.loadAllGoalsForPie();
    this.loadGoals();
  }

  /** Load ALL goals (unpaginated) for the pie chart summary */
  loadAllGoalsForPie() {
    this.goalService.getGoals(0, 1000).subscribe({
      next: (res) => {
        this.allGoals = res.content;
        this.computeStats();
        this.buildPieChart();
      }
    });
  }

  loadGoals() {
    this.loading = true;
    this.goalService.getGoals(this.page, 12, this.activeStatus ?? undefined, this.searchQuery || undefined).subscribe({
      next: (res) => {
        this.goals = this.page === 0 ? res.content : [...this.goals, ...res.content];
        this.lastPage = res.last;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  filterByStatus(status: GoalStatus | null) {
    this.activeStatus = status;
    this.page = 0;
    this.loadGoals();
  }

  onSearch() { this.page = 0; this.loadGoals(); }

  loadMore() { this.page++; this.loadGoals(); }

  getStrokeDashoffset(pct: number): number {
    return this.circumference - (pct / 100) * this.circumference;
  }

  getStatusBadgeClass(status: GoalStatus): string {
    const map: Record<string, string> = {
      'UPCOMING': 'gf-badge-warning', 'NOT_STARTED': 'gf-badge-default', 'IN_PROGRESS': 'gf-badge-primary',
      'COMPLETED': 'gf-badge-success', 'ARCHIVED': 'gf-badge-default'
    };
    return map[status] || 'gf-badge-default';
  }

  getStatusIcon(status: GoalStatus): string {
    const map: Record<string, string> = {
      'UPCOMING': 'event', 'NOT_STARTED': 'hourglass_empty', 'IN_PROGRESS': 'bolt',
      'COMPLETED': 'check_circle', 'ARCHIVED': 'cancel'
    };
    return map[status] || 'info';
  }

  formatStatus(status: GoalStatus): string {
    if (status === 'IN_PROGRESS') return 'Active';
    if (status === 'ARCHIVED') return 'Cancelled';
    if (status === 'NOT_STARTED') return 'Upcoming';
    return status.replace(/_/g, ' ');
  }

  /** % of days elapsed between startDate and endDate (0–100) */
  getDaysElapsedPct(startDate: string, endDate: string): number {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const now = Date.now();
    if (!startDate || !endDate || end <= start) return 0;
    const pct = Math.round(((now - start) / (end - start)) * 100);
    return Math.min(100, Math.max(0, pct));
  }

  /** Days remaining until endDate (can be negative if past) */
  getDaysLeft(endDate: string): number {
    if (!endDate) return 0;
    const diff = new Date(endDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  /** Returns a glow box-shadow string that gets brighter as pct increases */
  getProgressGlow(pct: number): string {
    const alpha = (pct / 100) * 0.7;
    const spread = Math.round((pct / 100) * 8);
    return `0 0 ${spread}px ${Math.round(spread/2)}px rgba(129,140,248,${alpha.toFixed(2)})`;
  }

  archiveGoal(goal: Goal) {
    this.goalService.archiveGoal(goal.id).subscribe(() => {
      goal.status = 'ARCHIVED';
      this.loadAllGoalsForPie();
    });
  }

  deleteGoal(goal: Goal) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'dark-dialog-panel',
      data: {
        title: 'Delete Goal',
        message: `Are you sure you want to delete the goal <strong>${goal.title}</strong>?<br><br>All associated habits and logs will be permanently removed.`,
        confirmText: 'Delete',
        isDanger: true
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.goalService.deleteGoal(goal.id).subscribe(() => {
          this.goals = this.goals.filter(g => g.id !== goal.id);
          this.loadAllGoalsForPie();
        });
      }
    });
  }

  /** Handle click on a pie chart slice to filter goals */
  onPieClick(event: any) {
    if (event.active && event.active.length > 0) {
      const idx = event.active[0].index;
      const statusKeys: GoalStatus[] = ['UPCOMING', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'];
      const clickedStatus = statusKeys[idx];
      // Toggle: if already selected, clear filter
      if (this.activeStatus === clickedStatus) {
        this.filterByStatus(null);
      } else {
        this.filterByStatus(clickedStatus);
      }
    }
  }

  private computeStats() {
    this.statusCounts = {};
    let totalProgress = 0;
    for (const goal of this.allGoals) {
      this.statusCounts[goal.status] = (this.statusCounts[goal.status] || 0) + 1;
      totalProgress += goal.progressPercentage || 0;
    }
    this.avgProgress = this.allGoals.length > 0 ? Math.round(totalProgress / this.allGoals.length) : 0;

    // Build legend items
    this.legendItems = [
      { label: 'Upcoming', status: 'UPCOMING', color: this.statusColors['UPCOMING'], count: this.statusCounts['UPCOMING'] || 0 },
      { label: 'Active', status: 'IN_PROGRESS', color: this.statusColors['IN_PROGRESS'], count: this.statusCounts['IN_PROGRESS'] || 0 },
      { label: 'Completed', status: 'COMPLETED', color: this.statusColors['COMPLETED'], count: this.statusCounts['COMPLETED'] || 0 },
      { label: 'Cancelled', status: 'ARCHIVED', color: this.statusColors['ARCHIVED'], count: this.statusCounts['ARCHIVED'] || 0 }
    ];
  }

  private buildPieChart() {
    const statusKeys: GoalStatus[] = ['UPCOMING', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'];
    const labels = ['Upcoming', 'Active', 'Completed', 'Cancelled'];
    const data = statusKeys.map(s => this.statusCounts[s] || 0);
    const colors = statusKeys.map(s => this.statusColors[s]);
    const hoverColors = ['#fde047', '#60a5fa', '#6ee7b7', '#d1d5db'];

    this.pieData = {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        hoverBackgroundColor: hoverColors,
        borderWidth: 2,
        borderColor: 'rgba(10, 14, 26, 0.8)',
        hoverBorderColor: 'rgba(255,255,255,0.2)',
        hoverOffset: 8
      }]
    };

    this.pieOptions = {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '62%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(17, 24, 39, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          callbacks: {
            label: (ctx) => {
              const total = (ctx.dataset.data as number[]).reduce((a: number, b: number) => a + b, 0);
              const pct = total > 0 ? Math.round((ctx.parsed / total) * 100) : 0;
              return ` ${ctx.label}: ${ctx.parsed} goal${ctx.parsed !== 1 ? 's' : ''} (${pct}%)`;
            }
          }
        }
      },
      animation: {
        animateRotate: true,
        duration: 800
      }
    };
  }
}
