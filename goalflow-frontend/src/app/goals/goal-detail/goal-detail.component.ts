import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { GoalService } from '../../core/services/goal.service';
import { HabitService } from '../../core/services/habit.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { Goal, Habit, DashboardData } from '../../core/models';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-goal-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatSnackBarModule, BaseChartDirective],
  template: `
    <!-- Loading State -->
    <div *ngIf="loading" class="loading-state">
      <div class="loader-ring">
        <div></div><div></div><div></div><div></div>
      </div>
      <p class="loader-text">Loading your dashboard...</p>
    </div>

    <div class="page-container" *ngIf="!loading && goal">

      <!-- ====== HEADER ====== -->
      <div class="detail-hero animate-fade-in-up">
        <!-- Breadcrumb -->
        <div class="breadcrumb">
          <a routerLink="/goals">
            <span class="material-icons-outlined">home</span> Goals
          </a>
          <span class="material-icons-outlined sep">chevron_right</span>
          <span class="current">{{ goal.title }}</span>
        </div>

        <!-- Full-width hero row -->
        <div class="hero-row">
          <div class="hero-left">
            <h1 class="hero-title">{{ goal.title }}</h1>
            <p *ngIf="goal.description" class="hero-desc">{{ goal.description }}</p>
          </div>
          <div class="hero-right">
            <div class="hero-chips">
              <span class="gf-badge" [ngClass]="getStatusBadgeClass(goal.status)">
                <span class="material-icons-outlined badge-icon" style="font-size: 14px; margin-right: 4px; vertical-align: middle;">{{ getStatusIcon(goal.status) }}</span>
                {{ formatStatus(goal.status) }}
              </span>
              <span class="hero-meta-chip">
                <span class="material-icons-outlined">event</span>
                Ends: {{ goal.endDate | date:'mediumDate' }}
              </span>
              <span class="hero-meta-chip" *ngIf="goal.startDate">
                <span class="material-icons-outlined">schedule</span>
                {{ goal.durationValue }} {{ goal.durationUnit | lowercase }}
              </span>
            </div>
            <a [routerLink]="['/goals', goal.id, 'edit']" class="edit-icon-btn" id="edit-goal-btn" title="Edit Goal">
              <span class="material-icons-outlined">edit</span>
            </a>
          </div>
        </div>
      </div>

      <!-- ====== METRICS CARDS ====== -->
      <div class="metrics-row animate-fade-in-up" style="animation-delay:80ms" *ngIf="dashData">
        <div class="metric-card metric-accent" id="metric-progress">
          <div class="metric-ring-wrap">
            <svg viewBox="0 0 120 120" class="metric-ring">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="8"/>
              <circle cx="60" cy="60" r="52" fill="none" stroke="url(#grad1)" stroke-width="8"
                      stroke-linecap="round" [attr.stroke-dasharray]="ringCirc"
                      [attr.stroke-dashoffset]="getRingOffset(dashData.overallProgress)"
                      transform="rotate(-90 60 60)" class="ring-anim"/>
              <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%">
                  <stop offset="0%" stop-color="#818cf8"/>
                  <stop offset="100%" stop-color="#c084fc"/>
                </linearGradient>
              </defs>
            </svg>
            <span class="ring-pct">{{ dashData.overallProgress }}<small>%</small></span>
          </div>
          <div class="metric-detail">
            <span class="metric-title">Overall Progress</span>
            <span class="metric-sub">Goal completion rate</span>
          </div>
        </div>
        <div class="metric-card" id="metric-completed">
          <div class="metric-icon-box success-box">
            <span class="material-icons-outlined">check_circle</span>
          </div>
          <div class="metric-detail">
            <span class="metric-big">{{ dashData.completedDays }}</span>
            <span class="metric-title">Days Completed</span>
          </div>
        </div>
        <div class="metric-card" id="metric-missed">
          <div class="metric-icon-box danger-box">
            <span class="material-icons-outlined">cancel</span>
          </div>
          <div class="metric-detail">
            <span class="metric-big">{{ dashData.missedDays }}</span>
            <span class="metric-title">Days Missed</span>
          </div>
        </div>
        <div class="metric-card" id="metric-success-rate">
          <div class="metric-icon-box info-box">
            <span class="material-icons-outlined">trending_up</span>
          </div>
          <div class="metric-detail">
            <span class="metric-big">{{ dashData.successRate }}<small>%</small></span>
            <span class="metric-title">Success Rate</span>
          </div>
        </div>
      </div>

      <!-- ====== CHARTS ROW ====== -->
      <div class="charts-row animate-fade-in-up" style="animation-delay:160ms" *ngIf="dashData">
        <div class="chart-panel gf-card" id="chart-gauge">
          <h3 class="panel-title">Goal Progress</h3>
          <div class="chart-wrap">
            <canvas baseChart [data]="gaugeData" [options]="gaugeOptions" type="doughnut"></canvas>
          </div>
        </div>
        <div class="chart-panel gf-card" id="chart-bar">
          <h3 class="panel-title">Habit Comparison</h3>
          <div class="chart-wrap">
            <canvas baseChart [data]="barData" [options]="barOptions" type="bar"></canvas>
          </div>
        </div>
      </div>

      <!-- ====== WEEKLY TREND ====== -->
      <div class="trend-panel gf-card animate-fade-in-up" style="animation-delay:240ms" *ngIf="dashData && dashData.weeklyTrends.length > 0" id="chart-trend">
        <h3 class="panel-title">Weekly Completion Trend</h3>
        <div class="chart-wrap wide">
          <canvas baseChart [data]="lineData" [options]="lineOptions" type="line"></canvas>
        </div>
      </div>

      <!-- ====== HEATMAP ====== -->
      <div class="heatmap-panel gf-card animate-fade-in-up" style="animation-delay:320ms" *ngIf="heatmapDays.length > 0" id="heatmap-section">
        <h3 class="panel-title">Activity Heatmap</h3>
        <p class="heatmap-sub">Habit completions across the tracking period</p>
        <div class="heatmap-scroll">
          <div class="heatmap-grid">
            <div *ngFor="let day of heatmapDays" class="hm-cell"
                 [class]="'lv-' + getHeatLevel(day.count)"
                 [title]="day.date + ': ' + day.count + ' completed'">
            </div>
          </div>
          <div class="heatmap-legend">
            <span>Less</span>
            <div class="hm-cell lv-0"></div>
            <div class="hm-cell lv-1"></div>
            <div class="hm-cell lv-2"></div>
            <div class="hm-cell lv-3"></div>
            <div class="hm-cell lv-4"></div>
            <span>More</span>
          </div>
        </div>
      </div>

      <!-- ====== HABITS TRACKER ====== -->
      <div class="habits-section animate-fade-in-up" style="animation-delay:400ms" id="habits-tracker">
        <div class="section-head">
          <h2 class="section-title">
            <span class="material-icons-outlined">checklist</span>
            Today's Habits
          </h2>
          <span class="habit-count">{{ habits.length }} habit{{ habits.length !== 1 ? 's' : '' }}</span>
        </div>

        <!-- Empty State -->
        <div *ngIf="habits.length === 0" class="empty-habits-card gf-card">
          <span class="material-icons-outlined empty-icon">playlist_add</span>
          <h3>No habits yet</h3>
          <p>Add habits to start tracking your daily progress</p>
          <a [routerLink]="['/goals', goal.id, 'habits']" class="gf-btn gf-btn-primary" id="add-habits-empty-btn">
            <span class="material-icons-outlined">add</span> Add Habits
          </a>
        </div>

        <!-- Habit Cards -->
        <div *ngIf="habits.length > 0" class="habits-grid">
          <div *ngFor="let habit of habits; let i = index"
               class="habit-tracker-card"
               [style.animation-delay]="(400 + i * 60) + 'ms'"
               [class.completed]="todayLogs[habit.id] === true"
               [class.missed]="todayLogs[habit.id] === false">

            <!-- Top: info -->
            <div class="ht-top">
              <div class="ht-info">
                <h4 class="ht-title">
                  <span class="material-icons-outlined" style="font-size: 1.1rem; color: var(--accent-primary); vertical-align: text-bottom; margin-right: 4px;">{{ habit.icon || 'task_alt' }}</span>
                  {{ habit.title }}
                </h4>
                <span class="ht-freq">
                  <span class="material-icons-outlined">repeat</span>
                  {{ habit.frequencyType | lowercase }} · {{ habit.targetPerPeriod }}x
                </span>
              </div>
              <div class="ht-streak" *ngIf="habit.currentStreak > 0">
                <span class="streak-fire">🔥</span>
                <span class="streak-num">{{ habit.currentStreak }}</span>
                <span class="streak-lbl">day streak</span>
              </div>
            </div>

            <!-- Progress bar -->
            <div class="ht-progress">
              <div class="ht-bar-track">
                <div class="ht-bar-fill" [style.width.%]="habit.completionPercentage"></div>
              </div>
              <span class="ht-pct">{{ habit.completionPercentage }}%</span>
            </div>

            <!-- Action buttons -->
            <div class="ht-actions">
              <button class="action-btn complete-btn"
                      [class.active]="todayLogs[habit.id] === true"
                      (click)="logToday(habit, true)"
                      [disabled]="loggingHabit[habit.id] || !isWithinWindow(habit)"
                      [title]="!isWithinWindow(habit) ? 'Outside attendance window' : ''"
                      [attr.id]="'complete-habit-' + habit.id">
                <span class="material-icons-outlined">{{ todayLogs[habit.id] === true ? 'task_alt' : 'check_circle_outline' }}</span>
                <span>{{ todayLogs[habit.id] === true ? 'Completed' : 'Complete' }}</span>
              </button>
              <button class="action-btn reject-btn"
                      [class.active]="todayLogs[habit.id] === false"
                      (click)="logToday(habit, false)"
                      [disabled]="loggingHabit[habit.id] || !isWithinWindow(habit)"
                      [title]="!isWithinWindow(habit) ? 'Outside attendance window' : ''"
                      [attr.id]="'reject-habit-' + habit.id">
                <span class="material-icons-outlined">{{ todayLogs[habit.id] === false ? 'highlight_off' : 'cancel' }}</span>
                <span>{{ todayLogs[habit.id] === false ? 'Missed' : 'Skip' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ========== LOADING STATE ========== */
    .loading-state {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-height: 70vh; gap: 20px;
    }
    .loader-ring { display: inline-block; position: relative; width: 56px; height: 56px; }
    .loader-ring div {
      box-sizing: border-box; display: block; position: absolute; width: 48px; height: 48px;
      margin: 4px; border: 3px solid transparent; border-radius: 50%;
      border-top-color: #818cf8; animation: loaderSpin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    }
    .loader-ring div:nth-child(1) { animation-delay: -0.45s; }
    .loader-ring div:nth-child(2) { animation-delay: -0.3s; }
    .loader-ring div:nth-child(3) { animation-delay: -0.15s; }
    @keyframes loaderSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .loader-text { color: var(--text-muted); font-size: 0.9rem; }

    /* ========== HERO HEADER ========== */
    .detail-hero {
      margin-bottom: 32px;
      padding: 24px 28px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
    }
    .breadcrumb {
      display: flex; align-items: center; gap: 6px; font-size: 0.8rem;
      color: var(--text-muted); margin-bottom: 16px;
    }
    .breadcrumb a {
      display: flex; align-items: center; gap: 4px;
      color: var(--text-muted); transition: var(--transition);
    }
    .breadcrumb a:hover { color: var(--accent-primary); }
    .breadcrumb a .material-icons-outlined { font-size: 14px; }
    .breadcrumb .sep { font-size: 16px; color: var(--text-muted); opacity: 0.5; }
    .breadcrumb .current { color: var(--accent-primary); font-weight: 500; }

    .hero-row {
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 24px; flex-wrap: wrap;
    }
    .hero-left { flex: 1; min-width: 0; }
    .hero-title {
      font-size: 2rem; font-weight: 800;
      background: linear-gradient(135deg, #e0e7ff 0%, #818cf8 40%, #c084fc 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text; line-height: 1.2; margin: 0;
    }
    .hero-desc { color: var(--text-secondary); margin-top: 8px; font-size: 0.9rem; }

    .hero-right {
      display: flex; align-items: center; gap: 16px;
      flex-shrink: 0;
    }
    .hero-chips {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    }
    .hero-meta-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 14px; border-radius: 20px;
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--border);
      font-size: 0.82rem; color: var(--text-secondary);
      font-weight: 500;
    }
    .hero-meta-chip .material-icons-outlined { font-size: 15px; color: var(--text-muted); }

    .edit-icon-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 38px; height: 38px; border-radius: 10px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--border);
      color: var(--text-secondary); text-decoration: none;
      transition: var(--transition);
    }
    .edit-icon-btn:hover {
      background: rgba(99, 102, 241, 0.15);
      border-color: var(--accent-primary); color: var(--accent-primary);
      transform: translateY(-1px);
    }
    .edit-icon-btn .material-icons-outlined { font-size: 18px; }

    .status-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
    .status-not_started .status-dot { background: #64748b; }
    .status-not_started { color: #64748b; border-color: rgba(100,116,139,0.3); }
    .status-upcoming .status-dot { background: #eab308; }
    .status-upcoming { color: #eab308; border-color: rgba(234, 179, 8, 0.3); background: rgba(234, 179, 8, 0.06); }
    .status-in_progress .status-dot { background: #3b82f6; }
    .status-in_progress { color: #3b82f6; border-color: rgba(59,130,246,0.3); background: rgba(59,130,246,0.06); }
    .status-completed .status-dot { background: #34d399; }
    .status-completed { color: #34d399; border-color: rgba(52,211,153,0.3); background: rgba(52,211,153,0.06); }
    .status-archived .status-dot { background: #9ca3af; }
    .status-archived { color: #9ca3af; border-color: rgba(156,163,175,0.3); }
    .hero-actions { display: flex; gap: 8px; }

    /* ========== METRICS ========== */
    .metrics-row {
      display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr;
      gap: 16px; margin-bottom: 24px;
    }
    .metric-card {
      display: flex; align-items: center; gap: 16px;
      padding: 22px 24px; border-radius: var(--radius-lg);
      background: var(--bg-card); border: 1px solid var(--border);
      transition: var(--transition);
    }
    .metric-card:hover { border-color: var(--border-hover); box-shadow: var(--shadow-glow); transform: translateY(-2px); }
    .metric-accent {
      background: linear-gradient(135deg, rgba(99,102,241,0.1), rgba(192,132,252,0.06));
      border-color: rgba(129,140,248,0.2);
    }
    .metric-ring-wrap { position: relative; width: 76px; height: 76px; flex-shrink: 0; }
    .metric-ring { width: 100%; height: 100%; }
    .ring-anim { transition: stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1); }
    .ring-pct {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      font-size: 1.2rem; font-weight: 800; color: var(--accent-primary);
    }
    .ring-pct small { font-size: 0.7rem; font-weight: 600; }
    .metric-icon-box {
      width: 52px; height: 52px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .metric-icon-box .material-icons-outlined { font-size: 24px; }
    .success-box { background: rgba(52,211,153,0.1); color: #34d399; }
    .danger-box { background: rgba(248,113,113,0.1); color: #f87171; }
    .info-box { background: rgba(96,165,250,0.1); color: #60a5fa; }
    .metric-detail { display: flex; flex-direction: column; }
    .metric-big { font-size: 1.75rem; font-weight: 800; line-height: 1.1; }
    .metric-big small { font-size: 0.9rem; font-weight: 600; }
    .metric-title { font-size: 0.8rem; color: var(--text-secondary); font-weight: 500; }
    .metric-sub { font-size: 0.7rem; color: var(--text-muted); margin-top: 2px; }

    /* ========== CHARTS ========== */
    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
    .chart-panel { padding: 24px; }
    .chart-panel:hover { transform: none; }
    .panel-title {
      font-size: 0.95rem; font-weight: 600; margin-bottom: 16px;
      color: var(--text-primary); display: flex; align-items: center; gap: 8px;
    }
    .chart-wrap { height: 260px; display: flex; align-items: center; justify-content: center; }
    .chart-wrap.wide { height: 280px; }
    .trend-panel { padding: 24px; margin-bottom: 20px; }
    .trend-panel:hover { transform: none; }

    /* ========== HEATMAP ========== */
    .heatmap-panel { padding: 24px; margin-bottom: 32px; }
    .heatmap-panel:hover { transform: none; }
    .heatmap-sub { font-size: 0.78rem; color: var(--text-muted); margin-bottom: 14px; }
    .heatmap-scroll { overflow-x: auto; padding-bottom: 4px; }
    .heatmap-grid {
      display: grid; grid-template-rows: repeat(7, 12px);
      grid-auto-flow: column; grid-auto-columns: 12px; gap: 3px;
      margin-bottom: 12px;
    }
    .hm-cell { width: 12px; height: 12px; border-radius: 2px; transition: transform 0.2s; }
    .hm-cell:hover { transform: scale(1.6); }
    .lv-0 { background: rgba(255,255,255,0.04); }
    .lv-1 { background: rgba(129,140,248,0.2); }
    .lv-2 { background: rgba(129,140,248,0.4); }
    .lv-3 { background: rgba(129,140,248,0.6); }
    .lv-4 { background: rgba(129,140,248,0.88); }
    .heatmap-legend { display: flex; align-items: center; gap: 4px; font-size: 0.7rem; color: var(--text-muted); }

    /* ========== HABITS SECTION ========== */
    .habits-section { margin-bottom: 48px; }
    .section-head {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 20px;
    }
    .section-title {
      display: flex; align-items: center; gap: 10px;
      font-size: 1.3rem; font-weight: 700;
      background: linear-gradient(135deg, #e0e7ff, #818cf8);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .section-title .material-icons-outlined {
      font-size: 22px; color: var(--accent-primary);
      -webkit-text-fill-color: initial;
    }
    .habit-count {
      font-size: 0.8rem; color: var(--text-muted);
      padding: 4px 12px; border-radius: 16px;
      background: rgba(255,255,255,0.04); border: 1px solid var(--border);
    }

    /* Empty State */
    .empty-habits-card {
      text-align: center; padding: 60px 24px;
      border: 1px dashed rgba(129,140,248,0.2);
      background: rgba(129,140,248,0.02);
    }
    .empty-habits-card:hover { transform: none; }
    .empty-icon { font-size: 56px; color: var(--text-muted); opacity: 0.3; margin-bottom: 12px; display: block; }
    .empty-habits-card h3 { margin-bottom: 6px; }
    .empty-habits-card p { color: var(--text-muted); margin-bottom: 20px; }

    /* Habit cards grid */
    .habits-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 16px;
    }
    .habit-tracker-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 22px 24px;
      transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
      animation: fadeInUp 0.5s ease-out forwards;
      position: relative; overflow: hidden;
    }
    .habit-tracker-card::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
      background: var(--accent-gradient); opacity: 0; transition: opacity 0.3s;
    }
    .habit-tracker-card:hover {
      border-color: var(--border-hover);
      box-shadow: 0 8px 32px rgba(0,0,0,0.3), 0 0 20px rgba(99,102,241,0.08);
      transform: translateY(-3px);
    }
    .habit-tracker-card:hover::before { opacity: 1; }
    .habit-tracker-card.completed { border-color: rgba(52,211,153,0.3); }
    .habit-tracker-card.completed::before { background: linear-gradient(90deg, #34d399, #6ee7b7); opacity: 1; }
    .habit-tracker-card.missed { border-color: rgba(248,113,113,0.2); }
    .habit-tracker-card.missed::before { background: linear-gradient(90deg, #f87171, #fca5a5); opacity: 1; }

    /* Habit card: top row */
    .ht-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
    .ht-info { flex: 1; min-width: 0; }
    .ht-title {
      font-size: 1rem; font-weight: 700; color: var(--text-primary);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .ht-freq {
      display: flex; align-items: center; gap: 4px;
      font-size: 0.75rem; color: var(--text-muted); margin-top: 3px;
    }
    .ht-freq .material-icons-outlined { font-size: 13px; }
    .ht-streak {
      display: flex; align-items: center; gap: 4px;
      padding: 4px 10px; border-radius: 16px;
      background: rgba(251,191,36,0.08); border: 1px solid rgba(251,191,36,0.15);
      flex-shrink: 0; margin-left: 12px;
    }
    .streak-fire { font-size: 14px; }
    .streak-num { font-size: 0.85rem; font-weight: 700; color: #fbbf24; }
    .streak-lbl { font-size: 0.65rem; color: var(--text-muted); }

    /* Habit card: progress */
    .ht-progress { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
    .ht-bar-track {
      flex: 1; height: 7px; background: rgba(255,255,255,0.06);
      border-radius: 4px; overflow: hidden;
    }
    .ht-bar-fill {
      height: 100%; border-radius: 4px; transition: width 0.8s cubic-bezier(0.4,0,0.2,1);
      background: linear-gradient(90deg, #6366f1, #a78bfa);
    }
    .ht-pct { font-size: 0.82rem; font-weight: 700; color: var(--accent-primary); min-width: 38px; text-align: right; }

    /* Habit card: action buttons */
    .ht-actions {
      display: flex; gap: 10px;
      padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.05);
    }
    .window-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .window-chip { background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.08); font-size: 0.75rem;}
    .action-btn {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
      padding: 10px 0; border-radius: 10px; border: 1px solid var(--border);
      background: rgba(255,255,255,0.02); color: var(--text-secondary);
      font-family: var(--font-family); font-size: 0.82rem; font-weight: 500;
      cursor: pointer; transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
    }
    .action-btn .material-icons-outlined { font-size: 18px; transition: transform 0.25s; }
    .action-btn:hover:not(:disabled) { transform: translateY(-1px); }
    .action-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

    .complete-btn:hover {
      background: rgba(52,211,153,0.08); border-color: rgba(52,211,153,0.3); color: #34d399;
    }
    .complete-btn:hover .material-icons-outlined { transform: scale(1.15); }
    .complete-btn.active {
      background: rgba(52,211,153,0.12); border-color: rgba(52,211,153,0.4);
      color: #34d399; font-weight: 600;
      box-shadow: 0 0 12px rgba(52,211,153,0.1);
    }

    .reject-btn:hover {
      background: rgba(248,113,113,0.08); border-color: rgba(248,113,113,0.3); color: #f87171;
    }
    .reject-btn:hover .material-icons-outlined { transform: scale(1.15); }
    .reject-btn.active {
      background: rgba(248,113,113,0.12); border-color: rgba(248,113,113,0.4);
      color: #f87171; font-weight: 600;
      box-shadow: 0 0 12px rgba(248,113,113,0.1);
    }

    /* ========== RESPONSIVE ========== */
    @media (max-width: 1200px) {
      .metrics-row { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 1024px) {
      .charts-row { grid-template-columns: 1fr; }
      .habits-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 768px) {
      .metrics-row { grid-template-columns: 1fr; }
      .detail-hero { flex-direction: column; }
      .hero-actions { width: 100%; }
      .habits-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class GoalDetailComponent implements OnInit {
  loading = true;
  goal: Goal | null = null;
  habits: Habit[] = [];
  dashData: DashboardData | null = null;
  todayLogs: Record<number, boolean | null> = {};
  loggingHabit: Record<number, boolean> = {};
  heatmapDays: { date: string; count: number }[] = [];
  ringCirc = 2 * Math.PI * 52;

  // Chart configs
  gaugeData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  gaugeOptions: ChartConfiguration<'doughnut'>['options'] = {};
  barData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };
  barOptions: ChartConfiguration<'bar'>['options'] = {};
  lineData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
  lineOptions: ChartConfiguration<'line'>['options'] = {};

  constructor(
    private route: ActivatedRoute,
    private goalService: GoalService,
    private habitService: HabitService,
    private dashboardService: DashboardService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({
      goal: this.goalService.getGoal(id),
      habits: this.habitService.getHabits(id),
      dashboard: this.dashboardService.getDashboard(id)
    }).subscribe({
      next: ({ goal, habits, dashboard }) => {
        this.goal = goal;
        this.habits = habits;
        this.dashData = dashboard;
        this.buildCharts(dashboard);
        this.buildHeatmap(dashboard);
        this.loading = false;
      },
      error: () => {
        // Fallback: load at least goal and habits if dashboard fails
        this.goalService.getGoal(id).subscribe(g => this.goal = g);
        this.habitService.getHabits(id).subscribe(h => this.habits = h);
        this.loading = false;
      }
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

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      'UPCOMING': 'gf-badge-warning', 'NOT_STARTED': 'gf-badge-default', 'IN_PROGRESS': 'gf-badge-primary',
      'COMPLETED': 'gf-badge-success', 'ARCHIVED': 'gf-badge-default'
    };
    return map[status] || 'gf-badge-default';
  }

  getStatusIcon(status: string): string {
    const map: Record<string, string> = {
      'UPCOMING': 'event', 'NOT_STARTED': 'hourglass_empty', 'IN_PROGRESS': 'bolt',
      'COMPLETED': 'check_circle', 'ARCHIVED': 'cancel'
    };
    return map[status] || 'info';
  }

  formatStatus(s: string): string { 
    if (s === 'IN_PROGRESS') return 'Active';
    if (s === 'ARCHIVED') return 'Cancelled';
    if (s === 'NOT_STARTED') return 'Upcoming';
    return s.replace(/_/g, ' '); 
  }

  formatTime(time: string): string {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  }

  isWithinWindow(habit: Habit): boolean {
    if (!this.goal) return true;

    let windows = this.goal.attendanceLevel === 'HABIT' ? habit.attendanceWindows : this.goal.attendanceWindows;
    
    if (!windows || windows.length === 0) return true;

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    return windows.some(win => {
      const [startH, startM] = win.startTime.split(':').map(Number);
      const [endH, endM] = win.endTime.split(':').map(Number);
      const startMins = startH * 60 + startM;
      const endMins = endH * 60 + endM;

      if (startMins <= endMins) {
        return currentMins >= startMins && currentMins <= endMins;
      } else {
        // Overnight window
        return currentMins >= startMins || currentMins <= endMins;
      }
    });
  }

  logToday(habit: Habit, completed: boolean) {
    if (this.loggingHabit[habit.id]) return;
    this.loggingHabit[habit.id] = true;
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const today = `${year}-${month}-${day}`;
    this.habitService.logHabit(habit.id, { logDate: today, completed, notes: '' }).subscribe({
      next: () => {
        this.todayLogs[habit.id] = completed;
        this.loggingHabit[habit.id] = false;
        // Refresh habits for updated completion %
        this.habitService.getHabits(this.goal!.id).subscribe(h => this.habits = h);
        this.snackBar.open(
          completed ? '✓ Marked as completed!' : '✗ Marked as missed',
          'OK',
          { duration: 2500, panelClass: completed ? ['snack-success'] : ['snack-danger'] }
        );
      },
      error: (err) => {
        this.loggingHabit[habit.id] = false;
        const msg = err.error?.message || 'Failed to log habit';
        this.snackBar.open(msg, 'OK', { duration: 3000, panelClass: ['snack-danger'] });
      }
    });
  }

  private buildCharts(data: DashboardData) {
    // Gauge (Doughnut)
    this.gaugeData = {
      labels: ['Completed', 'Remaining'],
      datasets: [{
        data: [data.overallProgress, 100 - data.overallProgress],
        backgroundColor: ['#818cf8', 'rgba(255,255,255,0.04)'],
        borderWidth: 0,
        circumference: 270,
        rotation: 225
      }]
    };
    this.gaugeOptions = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '78%',
      plugins: { legend: { display: false }, tooltip: { enabled: true } }
    };

    // Bar Chart
    const habitNames = data.habitStats.map(h => h.habitTitle);
    const habitPcts = data.habitStats.map(h => h.completionPercentage);
    const barColors = ['#818cf8', '#a78bfa', '#c084fc', '#e879f9', '#6366f1'];
    this.barData = {
      labels: habitNames,
      datasets: [{
        label: 'Completion %',
        data: habitPcts,
        backgroundColor: habitPcts.map((_, i) => barColors[i % barColors.length]),
        borderRadius: 8,
        borderSkipped: false
      }]
    };
    this.barOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true, max: 100,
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
        borderColor: '#818cf8',
        backgroundColor: 'rgba(129, 140, 248, 0.08)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#818cf8',
        pointBorderColor: '#818cf8',
        pointHoverRadius: 6,
        pointRadius: 3
      }]
    };
    this.lineOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true, max: 100,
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
        tooltip: { callbacks: { label: (ctx) => `${ctx.parsed.y}% completion` } }
      }
    };
  }

  private buildHeatmap(data: DashboardData) {
    this.heatmapDays = Object.entries(data.heatmapData || {})
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}
