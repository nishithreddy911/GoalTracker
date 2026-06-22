import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-dialog">
      <div class="dialog-icon-wrap" [class.danger]="data.isDanger">
        <span class="material-icons-outlined dialog-icon">
          {{ data.isDanger ? 'delete_forever' : 'help_outline' }}
        </span>
      </div>

      <h2 class="dialog-title">{{ data.title }}</h2>

      <p class="dialog-message" [innerHTML]="data.message"></p>

      <div class="dialog-actions">
        <button class="action-btn cancel-btn" mat-dialog-close>
          {{ data.cancelText || 'Cancel' }}
        </button>
        <button class="action-btn confirm-btn" [class.danger-btn]="data.isDanger" [mat-dialog-close]="true">
          <span class="material-icons-outlined btn-icon">{{ data.isDanger ? 'delete' : 'check' }}</span>
          {{ data.confirmText || 'Confirm' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-dialog {
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .dialog-icon-wrap {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(99, 102, 241, 0.12);
      margin-bottom: 20px;
    }
    .dialog-icon-wrap.danger {
      background: rgba(239, 68, 68, 0.12);
    }
    .dialog-icon {
      font-size: 28px;
      color: #818cf8;
    }
    .dialog-icon-wrap.danger .dialog-icon {
      color: #ef4444;
    }

    .dialog-title {
      font-size: 1.2rem;
      font-weight: 600;
      color: #f1f5f9;
      margin: 0 0 12px 0;
    }

    .dialog-message {
      font-size: 0.9rem;
      line-height: 1.6;
      color: #94a3b8;
      margin: 0 0 28px 0;
      max-width: 320px;
    }

    .dialog-actions {
      display: flex;
      gap: 12px;
      width: 100%;
    }

    .action-btn {
      flex: 1;
      padding: 10px 20px;
      border-radius: 10px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .btn-icon {
      font-size: 18px;
    }

    .cancel-btn {
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .cancel-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .confirm-btn {
      background: #6366f1;
      color: #fff;
    }
    .confirm-btn:hover {
      background: #4f46e5;
      box-shadow: 0 4px 16px rgba(99, 102, 241, 0.35);
    }

    .danger-btn {
      background: #ef4444;
      color: #fff;
    }
    .danger-btn:hover {
      background: #dc2626;
      box-shadow: 0 4px 16px rgba(239, 68, 68, 0.35);
    }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}
}
