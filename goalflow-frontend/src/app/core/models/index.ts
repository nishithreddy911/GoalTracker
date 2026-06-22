export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface Goal {
  id: number;
  title: string;
  description: string;
  startDate: string;
  durationValue: number;
  durationUnit: DurationUnit;
  endDate: string;
  status: GoalStatus;
  createdAt: string;
  habitCount: number;
  progressPercentage: number;
  attendanceLevel: 'GOAL' | 'HABIT';
  attendanceWindows?: AttendanceWindow[];
}

export interface GoalRequest {
  title: string;
  description: string;
  startDate: string;
  durationValue: number;
  durationUnit: DurationUnit;
  attendanceLevel: 'GOAL' | 'HABIT';
  attendanceWindows?: AttendanceWindowRequest[];
}

export interface GoalUpdateRequest {
  title: string;
  description: string;
  status: GoalStatus;
}

export interface Habit {
  id: number;
  goalId: number;
  title: string;
  description?: string;
  frequencyType: FrequencyType;
  targetPerPeriod: number;
  editableCount: number;
  icon?: string;
  createdAt: string;
  completionPercentage: number;
  currentStreak: number;
  attendanceWindows?: AttendanceWindow[];
}

export interface HabitRequest {
  goalId: number;
  title: string;
  description: string;
  frequencyType: FrequencyType;
  targetPerPeriod: number;
  icon?: string;
  attendanceWindows?: AttendanceWindowRequest[];
}

export interface AttendanceWindow {
  id: number;
  startTime: string;
  endTime: string;
}

export interface AttendanceWindowRequest {
  startTime: string;
  endTime: string;
}

export interface HabitUpdateRequest {
  title: string;
  description: string;
}

export interface HabitLog {
  id: number;
  habitId: number;
  logDate: string;
  completed: boolean;
  notes: string;
}

export interface HabitLogRequest {
  logDate: string;
  completed: boolean;
  notes: string;
}

export interface DashboardData {
  goalId: number;
  goalTitle: string;
  overallProgress: number;
  habitStats: HabitStats[];
  totalExpectedDays: number;
  completedDays: number;
  missedDays: number;
  successRate: number;
  weeklyTrends: WeeklyTrend[];
  heatmapData: { [key: string]: number };
}

export interface HabitStats {
  habitId: number;
  habitTitle: string;
  completionPercentage: number;
  currentStreak: number;
  longestStreak: number;
  averageStreak: number;
  totalCompleted: number;
  totalExpected: number;
}

export interface WeeklyTrend {
  weekLabel: string;
  completionRate: number;
  completedCount: number;
  totalCount: number;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  referenceId: number;
  createdAt: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export type DurationUnit = 'DAYS' | 'WEEKS' | 'MONTHS' | 'YEARS';
export type GoalStatus = 'UPCOMING' | 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';
export type FrequencyType = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
