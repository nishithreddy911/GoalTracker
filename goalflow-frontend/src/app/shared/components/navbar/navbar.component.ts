import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatButtonModule, MatIconModule, MatBadgeModule, MatMenuModule, MatDividerModule],
  template: `
    <nav class="navbar">
      <div class="navbar-content">
        <a routerLink="/goals" class="logo">
          <span class="logo-icon">◆</span>
          <span class="logo-text">GoalFlow</span>
        </a>

        <div class="nav-links">
          <a routerLink="/goals" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="material-icons-outlined">flag</span>
            Goals
          </a>
        </div>

        <div class="nav-actions">
          <button mat-icon-button [matMenuTriggerFor]="notifMenu" class="notif-btn">
            <mat-icon [matBadge]="unreadCount > 0 ? unreadCount : null"
                      matBadgeColor="warn" matBadgeSize="small"
                      fontSet="material-icons-outlined">notifications</mat-icon>
          </button>
          <mat-menu #notifMenu="matMenu" class="notif-menu">
            <div class="notif-header">
              <span>Notifications</span>
              <button mat-button (click)="markAllRead()" *ngIf="unreadCount > 0">Mark all read</button>
            </div>
            <div *ngIf="notifications.length === 0" class="notif-empty">
              No notifications yet
            </div>
            <button mat-menu-item *ngFor="let n of notifications" [class.unread]="!n.isRead">
              <span class="notif-title">{{ n.title }}</span>
              <span class="notif-message">{{ n.message }}</span>
            </button>
          </mat-menu>

          <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-btn">
            <div class="avatar">{{ getUserInitial() }}</div>
          </button>
          <mat-menu #userMenu="matMenu">
            <div class="user-info">
              <strong>{{ auth.currentUser()?.name }}</strong>
              <small>{{ auth.currentUser()?.email }}</small>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="auth.logout()">
              <mat-icon fontSet="material-icons-outlined">logout</mat-icon>
              <span>Logout</span>
            </button>
          </mat-menu>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 64px;
      background: rgba(10, 14, 26, 0.85);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border);
      z-index: 1000;
    }

    .navbar-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 24px;
      height: 100%;
      display: flex;
      align-items: center;
      gap: 32px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text-primary);
      font-weight: 700;
      font-size: 1.25rem;
    }

    .logo-icon {
      background: var(--accent-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-size: 1.5rem;
    }

    .logo-text {
      background: var(--accent-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .nav-links {
      display: flex;
      gap: 8px;
      flex: 1;
    }

    .nav-links a {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 0.875rem;
      font-weight: 500;
      transition: var(--transition);
    }

    .nav-links a:hover {
      background: var(--bg-glass-hover);
      color: var(--text-primary);
    }

    .nav-links a.active {
      background: rgba(99, 102, 241, 0.15);
      color: var(--accent-primary);
    }

    .nav-links a .material-icons-outlined {
      font-size: 18px;
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--accent-gradient);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .notif-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      font-weight: 600;
      border-bottom: 1px solid var(--border);
    }

    .notif-empty {
      padding: 24px 16px;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.875rem;
    }

    .notif-title {
      display: block;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .notif-message {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .unread {
      border-left: 3px solid var(--accent-primary);
    }

    .user-info {
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .user-info small {
      color: var(--text-muted);
      font-size: 0.75rem;
    }
  `]
})
export class NavbarComponent implements OnInit {
  unreadCount = 0;
  notifications: any[] = [];

  constructor(
    public auth: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.loadNotifications();
  }

  loadNotifications() {
    this.notificationService.getUnreadCount().subscribe(res => {
      this.unreadCount = res.count;
    });
    this.notificationService.getNotifications(0, 5).subscribe(res => {
      this.notifications = res.content;
    });
  }

  markAllRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.unreadCount = 0;
      this.notifications = this.notifications.map(n => ({ ...n, isRead: true }));
    });
  }

  getUserInitial(): string {
    const name = this.auth.currentUser()?.name || '';
    return name.charAt(0).toUpperCase();
  }
}
