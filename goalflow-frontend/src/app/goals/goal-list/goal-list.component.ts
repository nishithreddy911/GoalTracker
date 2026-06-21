import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartEvent, ActiveElement } from 'chart.js';
import { GoalService } from '../../core/services/goal.service';
import { Goal, GoalStatus } from '../../core/models';

@Component({
  selector: 'app-goal-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatButtonModule, MatIconModule, MatChipsModule, MatProgressSpinnerModule, MatMenuModule, BaseChartDirective],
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
          <div class="goal-card-header">
            <div class="goal-status-dot" [class]="'status-' + goal.status.toLowerCase()"></div>
            <button mat-icon-button [matMenuTriggerFor]="goalMenu" class="more-btn">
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

          <a [routerLink]="['/goals', goal.id]" class="goal-card-body">
            <h3>{{ goal.title }}</h3>
            <p class="goal-desc">{{ goal.description || 'No description' }}</p>

            <!-- Progress Ring -->
            <div class="progress-section">
              <svg class="progress-ring" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="6"/>
                <circle cx="40" cy="40" r="34" fill="none" stroke="url(#grad)" stroke-width="6"
                        stroke-linecap="round" [attr.stroke-dasharray]="circumference"
                        [attr.stroke-dashoffset]="getStrokeDashoffset(goal.progressPercentage)"
                        transform="rotate(-90 40 40)"/>
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%">
                    <stop offset="0%" stop-color="#6366f1"/>
                    <stop offset="100%" stop-color="#a78bfa"/>
                  </linearGradient>
                </defs>
              </svg>
              <span class="progress-text">{{ goal.progressPercentage || 0 }}%</span>
            </div>

            <div class="goal-meta">
              <div class="meta-item">
                <span class="material-icons-outlined">calendar_today</span>
                {{ goal.durationValue }} {{ goal.durationUnit | lowercase }}
              </div>
              <div class="meta-item">
                <span class="material-icons-outlined">checklist</span>
                {{ goal.habitCount }} habits
              </div>
            </div>
          </a>

          <div class="goal-card-footer">
            <span class="gf-badge" [ngClass]="getStatusBadgeClass(goal.status)">{{ formatStatus(goal.status) }}</span>
            <span class="date-label">{{ goal.endDate | date:'mediumDate' }}</span>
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

    .goals-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; }

    .goal-card { padding: 0; overflow: hidden; }
    .goal-card-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 16px 0; }
    .goal-status-dot { width: 8px; height: 8px; border-radius: 50%; }
    .status-not_started { background: var(--text-muted); }
    .status-in_progress { background: var(--accent-primary); box-shadow: 0 0 8px var(--accent-glow); }
    .status-completed { background: var(--success); box-shadow: 0 0 8px rgba(52, 211, 153, 0.4); }
    .status-archived { background: var(--warning); }
    .more-btn { opacity: 0.5; transition: var(--transition); }
    .goal-card:hover .more-btn { opacity: 1; }

    .goal-card-body { display: block; padding: 16px 20px; text-decoration: none; color: inherit; }
    .goal-card-body h3 { font-size: 1.1rem; margin-bottom: 4px; }
    .goal-desc { font-size: 0.8rem; color: var(--text-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 16px; }

    .progress-section { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .progress-ring { width: 60px; height: 60px; }
    .progress-text { font-size: 1.25rem; font-weight: 700; color: var(--accent-primary); }

    .goal-meta { display: flex; gap: 16px; }
    .meta-item { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: var(--text-muted); }
    .meta-item .material-icons-outlined { font-size: 16px; }

    .goal-card-footer { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; border-top: 1px solid var(--border); }
    .date-label { font-size: 0.75rem; color: var(--text-muted); }

    .load-more { text-align: center; margin-top: 32px; }

    .danger-item { color: var(--danger) !important; }

    /* ========== RESPONSIVE ========== */
    @media (max-width: 1024px) {
      .overview-grid { grid-template-columns: 1fr; }
      .stats-column { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 600px) {
      .stats-column { grid-template-columns: 1fr; }
      .pie-legend { flex-direction: column; align-items: stretch; }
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
  circumference = 2 * Math.PI * 34;

  // Status counts for pie chart
  statusCounts: Record<string, number> = {};
  avgProgress = 0;

  // Pie chart
  pieData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  pieOptions: ChartConfiguration<'doughnut'>['options'] = {};

  // Legend
  legendItems: { label: string; status: GoalStatus | null; color: string; count: number }[] = [];

  private statusColors: Record<string, string> = {
    NOT_STARTED: '#64748b',
    IN_PROGRESS: '#818cf8',
    COMPLETED: '#34d399',
    ARCHIVED: '#fbbf24'
  };

  statuses = [
    { label: 'All', value: null as GoalStatus | null },
    { label: 'Not Started', value: 'NOT_STARTED' as GoalStatus },
    { label: 'In Progress', value: 'IN_PROGRESS' as GoalStatus },
    { label: 'Completed', value: 'COMPLETED' as GoalStatus },
    { label: 'Archived', value: 'ARCHIVED' as GoalStatus }
  ];

  constructor(private goalService: GoalService) {}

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
      'NOT_STARTED': 'gf-badge-default', 'IN_PROGRESS': 'gf-badge-info',
      'COMPLETED': 'gf-badge-success', 'ARCHIVED': 'gf-badge-warning'
    };
    return map[status] || 'gf-badge-default';
  }

  formatStatus(status: GoalStatus): string {
    return status.replace(/_/g, ' ');
  }

  archiveGoal(goal: Goal) {
    this.goalService.archiveGoal(goal.id).subscribe(() => {
      goal.status = 'ARCHIVED';
      this.loadAllGoalsForPie();
    });
  }

  deleteGoal(goal: Goal) {
    if (confirm('Are you sure you want to delete this goal?')) {
      this.goalService.deleteGoal(goal.id).subscribe(() => {
        this.goals = this.goals.filter(g => g.id !== goal.id);
        this.loadAllGoalsForPie();
      });
    }
  }

  /** Handle click on a pie chart slice to filter goals */
  onPieClick(event: any) {
    if (event.active && event.active.length > 0) {
      const idx = event.active[0].index;
      const statusKeys: GoalStatus[] = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'];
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
      { label: 'Not Started', status: 'NOT_STARTED', color: this.statusColors['NOT_STARTED'], count: this.statusCounts['NOT_STARTED'] || 0 },
      { label: 'In Progress', status: 'IN_PROGRESS', color: this.statusColors['IN_PROGRESS'], count: this.statusCounts['IN_PROGRESS'] || 0 },
      { label: 'Completed', status: 'COMPLETED', color: this.statusColors['COMPLETED'], count: this.statusCounts['COMPLETED'] || 0 },
      { label: 'Archived', status: 'ARCHIVED', color: this.statusColors['ARCHIVED'], count: this.statusCounts['ARCHIVED'] || 0 }
    ];
  }

  private buildPieChart() {
    const statusKeys: GoalStatus[] = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'];
    const labels = ['Not Started', 'In Progress', 'Completed', 'Archived'];
    const data = statusKeys.map(s => this.statusCounts[s] || 0);
    const colors = statusKeys.map(s => this.statusColors[s]);
    const hoverColors = ['#94a3b8', '#a5b4fc', '#6ee7b7', '#fcd34d'];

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
