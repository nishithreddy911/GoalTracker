import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Goal, GoalRequest, GoalUpdateRequest, Page, GoalStatus } from '../models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GoalService {
  private readonly apiUrl = `${environment.apiUrl}/goals`;

  constructor(private http: HttpClient) {}

  getGoals(page = 0, size = 10, status?: GoalStatus, search?: string): Observable<Page<Goal>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (status) params = params.set('status', status);
    if (search) params = params.set('search', search);
    return this.http.get<Page<Goal>>(this.apiUrl, { params });
  }

  getGoal(id: number): Observable<Goal> {
    return this.http.get<Goal>(`${this.apiUrl}/${id}`);
  }

  createGoal(request: GoalRequest): Observable<Goal> {
    return this.http.post<Goal>(this.apiUrl, request);
  }

  updateGoal(id: number, request: GoalUpdateRequest): Observable<Goal> {
    return this.http.put<Goal>(`${this.apiUrl}/${id}`, request);
  }

  deleteGoal(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  archiveGoal(id: number): Observable<Goal> {
    return this.http.put<Goal>(`${this.apiUrl}/${id}/archive`, {});
  }
}
