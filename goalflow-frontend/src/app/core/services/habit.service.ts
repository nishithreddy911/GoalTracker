import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Habit, HabitRequest, HabitUpdateRequest, HabitLog, HabitLogRequest, Page } from '../models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class HabitService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getHabits(goalId: number): Observable<Habit[]> {
    return this.http.get<Habit[]>(`${this.apiUrl}/goals/${goalId}/habits`);
  }

  getHabit(id: number): Observable<Habit> {
    return this.http.get<Habit>(`${this.apiUrl}/habits/${id}`);
  }

  createHabit(request: HabitRequest): Observable<Habit> {
    return this.http.post<Habit>(`${this.apiUrl}/habits`, request);
  }

  updateHabit(id: number, request: HabitUpdateRequest): Observable<Habit> {
    return this.http.put<Habit>(`${this.apiUrl}/habits/${id}`, request);
  }

  deleteHabit(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/habits/${id}`);
  }

  logHabit(habitId: number, request: HabitLogRequest): Observable<HabitLog> {
    return this.http.post<HabitLog>(`${this.apiUrl}/habits/${habitId}/log`, request);
  }

  getHabitLogs(habitId: number, page = 0, size = 30): Observable<Page<HabitLog>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<HabitLog>>(`${this.apiUrl}/habits/${habitId}/logs`, { params });
  }

  getHabitLogsByRange(habitId: number, start: string, end: string): Observable<HabitLog[]> {
    const params = new HttpParams().set('start', start).set('end', end);
    return this.http.get<HabitLog[]>(`${this.apiUrl}/habits/${habitId}/logs/range`, { params });
  }
}
