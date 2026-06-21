import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'goals',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'goals',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./goals/goal-list/goal-list.component').then(m => m.GoalListComponent)
      },
      {
        path: 'create',
        loadComponent: () => import('./goals/goal-create/goal-create.component').then(m => m.GoalCreateComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./goals/goal-detail/goal-detail.component').then(m => m.GoalDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./goals/goal-edit/goal-edit.component').then(m => m.GoalEditComponent)
      },
      {
        path: ':id/habits',
        loadComponent: () => import('./habits/habit-list/habit-list.component').then(m => m.HabitListComponent)
      },
      {
        path: ':id/dashboard',
        loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'goals'
  }
];
