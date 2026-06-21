import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { DashboardService } from '../core/services/dashboard.service';
import { DashboardData, HabitStats } from '../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  template: `
    <div class="page-container" *ngIf="data">
      <!-- Header -->
      <div class="dash-header animate-fade-in-up">
        <div>
          <div class="breadcrumb">
            <a routerLink="/goals">Goals</a>
            <span class="material-icons-outlined">chevron_right</span>
            <a [routerLink]="['/goals', data.goalId]">{{ data.goalTitle }}</a>
            <span class="material-icons-outlined">chevron_right</span>
            <span>Dashboard</span>
          </div>
          <h1 class="page-title">{{ data.goalTitle }} — Dashboard</h1>
        </div>
      </div>

      <!-- Top Metric Cards -->
      <div class="metrics-grid animate-fade-in-up" style="animation-delay: 100ms">
        <!-- Overall Progress -->
        <div class="metric-card accent">
          <div class="metric-ring-container">
            <svg viewBox="0 0 120 120" class="metric-ring">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="8"/>
              <circle cx="60" cy="60" r="52" fill="none" stroke="url(#progressGrad)" stroke-width="8"
                      stroke-linecap="round" [attr.stroke-dasharray]="ringCirc"
                      [attr.stroke-dashoffset]="getRingOffset(data.overallProgress)"
                      transform="rotate(-90 60 60)" class="progress-anim"/>
              <defs>
                <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%">
                  <stop offset="0%" stop-color="#6366f1"/>
                  <stop offset="100%" stop-color="#a78bfa"/>
                </linearGradient>
              </defs>
            </svg>
            <span class="ring-text">{{ data.overallProgress }}%</span>
          </div>
          <div class="metric-info">
            <span class="metric-label">Overall Progress</span>
            <span class="metric-sub">Goal completion</span>
          </div>
        </div>

        <!-- Completed Days -->
        <div class="metric-card">
          <span class="metric-icon success">✓</span>
          <div class="metric-info">
            <span class="metric-value">{{ data.completedDays }}</span>
            <span class="metric-label">Completed Days</span>
          </div>
        </div>

        <!-- Missed Days -->
        <div class="metric-card">
          <span class="metric-icon danger">✗</span>
          <div class="metric-info">
            <span class="metric-value">{{ data.missedDays }}</span>
            <span class="metric-label">Missed Days</span>
          </div>
        </div>

        <!-- Success Rate -->
        <div class="metric-card">
          <span class="metric-icon info">📊</span>
          <div class="metric-info">
            <span class="metric-value">{{ data.successRate }}%</span>
            <span class="metric-label">Success Rate</span>
          </div>
        </div>
      </div>

      <!-- Streak Cards -->
      <div class="streak-grid animate-fade-in-up" style="animation-delay: 200ms">
        <div *ngFor="let stat of data.habitStats" class="streak-card gf-card">
          <h4>{{ stat.habitTitle }}</h4>
          <div class="streak-numbers">
            <div class="streak-item">
              <span class="streak-value fire">🔥 {{ stat.currentStreak }}</span>
              <span class="streak-label">Current</span>
            </div>
            <div class="streak-item">
              <span class="streak-value">{{ stat.longestStreak }}</span>
              <span class="streak-label">Longest</span>
            </div>
            <div class="streak-item">
              <span class="streak-value">{{ stat.averageStreak }}</span>
              <span class="streak-label">Average</span>
            </div>
          </div>
          <div class="mini-progress">
            <div class="mini-bar">
              <div class="mini-fill" [style.width.%]="stat.completionPercentage"></div>
            </div>
            <span>{{ stat.completionPercentage }}%</span>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-grid animate-fade-in-up" style="animation-delay: 300ms">
        <!-- Goal Progress Gauge -->
        <div class="chart-card gf-card">
          <h3>Goal Progress</h3>
          <div class="chart-container">
            <canvas baseChart [data]="gaugeData" [options]="gaugeOptions" type="doughnut"></canvas>
          </div>
        </div>

        <!-- Habit Comparison Bar -->
        <div class="chart-card gf-card">
          <h3>Habit Comparison</h3>
          <div class="chart-container">
            <canvas baseChart [data]="barData" [options]="barOptions" type="bar"></canvas>
          </div>
        </div>
      </div>

      <!-- Weekly Trend -->
      <div class="chart-card gf-card full-width animate-fade-in-up" style="animation-delay: 400ms">
        <h3>Weekly Completion Trend</h3>
        <div class="chart-container wide">
          <canvas baseChart [data]="lineData" [options]="lineOptions" type="line"></canvas>
        </div>
      </div>

      <!-- Heatmap -->
      <div class="heatmap-card gf-card animate-fade-in-up" style="animation-delay: 500ms">
        <h3>Activity Heatmap</h3>
        <p class="heatmap-subtitle">Habit completions over the last 365 days</p>
        <div class="heatmap-container">
          <div class="heatmap-grid">
            <div *ngFor="let day of heatmapDays" class="heatmap-cell"
                 [class]="'level-' + getHeatLevel(day.count)"
                 [title]="day.date + ': ' + day.count + ' completed'">
            </div>
          </div>
          <div class="heatmap-legend">
            <span>Less</span>
            <div class="heatmap-cell level-0"></div>
            <div class="heatmap-cell level-1"></div>
            <div class="heatmap-cell level-2"></div>
            <div class="heatmap-cell level-3"></div>
            <div class="heatmap-cell level-4"></div>
            <span>More</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="!data" class="loading-dash">
      <div class="loader"></div>
      <p>Loading dashboard...</p>
    </div>
  `,
  styles: [`
    .dash-header { margin-bottom: 28px; }
    .breadcrumb { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 8px; }
    .breadcrumb a { color: var(--text-muted); } .breadcrumb a:hover { color: var(--accent-primary); }
    .breadcrumb .material-icons-outlined { font-size: 16px; }

    /* Metrics */
    .metrics-grid { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .metric-card { display: flex; align-items: center; gap: 16px; padding: 24px; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); }
    .metric-card.accent { background: linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(139, 92, 246, 0.08)); border-color: rgba(99, 102, 241, 0.2); }
    .metric-ring-container { position: relative; width: 80px; height: 80px; }
    .metric-ring { width: 100%; height: 100%; }
    .ring-text { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 1.1rem; font-weight: 700; color: var(--accent-primary); }
    .progress-anim { transition: stroke-dashoffset 1s ease-out; }
    .metric-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    .metric-icon.success { background: var(--success-bg); }
    .metric-icon.danger { background: var(--danger-bg); }
    .metric-icon.info { background: rgba(96, 165, 250, 0.1); }
    .metric-info { display: flex; flex-direction: column; }
    .metric-value { font-size: 1.75rem; font-weight: 700; }
    .metric-label { font-size: 0.8rem; color: var(--text-secondary); font-weight: 500; }
    .metric-sub { font-size: 0.7rem; color: var(--text-muted); }

    /* Streaks */
    .streak-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .streak-card { padding: 20px; }
    .streak-card:hover { transform: none; }
    .streak-card h4 { font-size: 0.95rem; margin-bottom: 12px; }
    .streak-numbers { display: flex; gap: 20px; margin-bottom: 12px; }
    .streak-item { display: flex; flex-direction: column; }
    .streak-value { font-size: 1.1rem; font-weight: 700; }
    .streak-value.fire { color: var(--warning); }
    .streak-label { font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .mini-progress { display: flex; align-items: center; gap: 8px; }
    .mini-bar { flex: 1; height: 6px; background: var(--bg-glass); border-radius: 3px; overflow: hidden; }
    .mini-fill { height: 100%; background: var(--accent-gradient); border-radius: 3px; transition: width 0.8s ease; }
    .mini-progress span { font-size: 0.8rem; font-weight: 600; color: var(--accent-primary); }

    /* Charts */
    .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
    .chart-card { padding: 24px; }
    .chart-card:hover { transform: none; }
    .chart-card h3 { font-size: 1rem; margin-bottom: 16px; }
    .chart-container { height: 280px; display: flex; align-items: center; justify-content: center; }
    .chart-container.wide { height: 300px; }
    .full-width { margin-bottom: 20px; }

    /* Heatmap */
    .heatmap-card { padding: 24px; }
    .heatmap-card:hover { transform: none; }
    .heatmap-subtitle { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 16px; }
    .heatmap-container { overflow-x: auto; }
    .heatmap-grid { display: grid; grid-template-rows: repeat(7, 12px); grid-auto-flow: column; grid-auto-columns: 12px; gap: 3px; margin-bottom: 12px; }
    .heatmap-cell { width: 12px; height: 12px; border-radius: 2px; }
    .level-0 { background: rgba(255, 255, 255, 0.04); }
    .level-1 { background: rgba(99, 102, 241, 0.2); }
    .level-2 { background: rgba(99, 102, 241, 0.4); }
    .level-3 { background: rgba(99, 102, 241, 0.6); }
    .level-4 { background: rgba(99, 102, 241, 0.85); }
    .heatmap-legend { display: flex; align-items: center; gap: 4px; font-size: 0.7rem; color: var(--text-muted); }

    .loading-dash { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: 16px; }
    .loader { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--accent-primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 1024px) { .metrics-grid { grid-template-columns: 1fr 1fr; } .charts-grid { grid-template-columns: 1fr; } }
    @media (max-width: 768px) { .metrics-grid { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit {
  data: DashboardData | null = null;
  ringCirc = 2 * Math.PI * 52;
  heatmapDays: { date: string; count: number }[] = [];

  // Chart configs
  gaugeData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  gaugeOptions: ChartConfiguration<'doughnut'>['options'] = {};
  barData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };
  barOptions: ChartConfiguration<'bar'>['options'] = {};
  lineData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
  lineOptions: ChartConfiguration<'line'>['options'] = {};

  constructor(private route: ActivatedRoute, private dashboardService: DashboardService) {}

  ngOnInit() {
    const goalId = Number(this.route.snapshot.paramMap.get('id'));
    this.dashboardService.getDashboard(goalId).subscribe(data => {
      this.data = data;
      this.buildCharts(data);
      this.buildHeatmap(data);
    });
  }

  getRingOffset(pct: number): number {
    return this.ringCirc - (pct / 100) * this.ringCirc;
  }

  getHeatLevel(count: number): number {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count <= 4) return 3;
    return 4;
  }

  private buildCharts(data: DashboardData) {
    // Gauge (Doughnut)
    this.gaugeData = {
      labels: ['Completed', 'Remaining'],
      datasets: [{
        data: [data.overallProgress, 100 - data.overallProgress],
        backgroundColor: ['#6366f1', 'rgba(255,255,255,0.05)'],
        borderWidth: 0,
        circumference: 270,
        rotation: 225
      }]
    };
    this.gaugeOptions = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '78%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
      }
    };

    // Bar Chart
    const habitNames = data.habitStats.map(h => h.habitTitle);
    const habitPcts = data.habitStats.map(h => h.completionPercentage);
    this.barData = {
      labels: habitNames,
      datasets: [{
        label: 'Completion %',
        data: habitPcts,
        backgroundColor: habitPcts.map((_, i) => {
          const colors = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8'];
          return colors[i % colors.length];
        }),
        borderRadius: 8,
        borderSkipped: false
      }]
    };
    this.barOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: '#64748b', callback: (v) => v + '%' },
          grid: { color: 'rgba(255,255,255,0.04)' }
        },
        x: {
          ticks: { color: '#94a3b8', maxRotation: 45 },
          grid: { display: false }
        }
      },
      plugins: { legend: { display: false } }
    };

    // Line Chart (Weekly Trend)
    this.lineData = {
      labels: data.weeklyTrends.map(w => w.weekLabel),
      datasets: [{
        label: 'Completion Rate',
        data: data.weeklyTrends.map(w => w.completionRate),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#6366f1',
        pointHoverRadius: 6,
        pointRadius: 3
      }]
    };
    this.lineOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: '#64748b', callback: (v) => v + '%' },
          grid: { color: 'rgba(255,255,255,0.04)' }
        },
        x: {
          ticks: { color: '#94a3b8', maxRotation: 45, font: { size: 10 } },
          grid: { display: false }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.parsed.y}% completion`
          }
        }
      }
    };
  }

  private buildHeatmap(data: DashboardData) {
    this.heatmapDays = Object.entries(data.heatmapData || {}).map(([date, count]) => ({ date, count }));
  }
}
