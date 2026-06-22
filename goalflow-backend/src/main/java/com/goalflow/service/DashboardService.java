package com.goalflow.service;

import com.goalflow.dto.dashboard.DashboardResponse;
import com.goalflow.dto.dashboard.HabitStats;
import com.goalflow.dto.dashboard.WeeklyTrend;
import com.goalflow.entity.Goal;
import com.goalflow.entity.Habit;
import com.goalflow.entity.HabitLog;
import com.goalflow.enums.FrequencyType;
import com.goalflow.repository.HabitLogRepository;
import com.goalflow.repository.HabitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final GoalService goalService;
    private final HabitRepository habitRepository;
    private final HabitLogRepository habitLogRepository;

    /**
     * Build the complete dashboard for a goal.
     */
    public DashboardResponse getDashboard(Long userId, Long goalId) {
        Goal goal = goalService.findGoalByIdAndUser(goalId, userId);
        List<Habit> habits = habitRepository.findByGoalIdOrderByCreatedAtAsc(goalId);

        List<HabitStats> habitStatsList = new ArrayList<>();
        int totalExpected = 0;
        int totalCompleted = 0;

        for (Habit habit : habits) {
            HabitStats stats = calculateHabitStats(habit, goal);
            habitStatsList.add(stats);
            totalExpected += stats.getTotalExpected();
            totalCompleted += stats.getTotalCompleted();
        }

        double overallProgress = totalExpected > 0
                ? Math.round((double) totalCompleted / totalExpected * 10000.0) / 100.0
                : 0;

        int missedDays = totalExpected - totalCompleted;
        double successRate = totalExpected > 0
                ? Math.round((double) totalCompleted / totalExpected * 10000.0) / 100.0
                : 0;

        // Weekly trends (last 12 weeks)
        List<WeeklyTrend> weeklyTrends = calculateWeeklyTrends(habits, 12);

        // Heatmap data (last 365 days)
        Map<String, Integer> heatmapData = calculateHeatmapData(habits);

        return DashboardResponse.builder()
                .goalId(goal.getId())
                .goalTitle(goal.getTitle())
                .overallProgress(overallProgress)
                .habitStats(habitStatsList)
                .totalExpectedDays(totalExpected)
                .completedDays(totalCompleted)
                .missedDays(missedDays)
                .successRate(successRate)
                .weeklyTrends(weeklyTrends)
                .heatmapData(heatmapData)
                .build();
    }

    /**
     * Calculate statistics for a single habit.
     */
    private HabitStats calculateHabitStats(Habit habit, Goal goal) {
        LocalDate startDate = goal.getStartDate();
        LocalDate endDate = goal.getEndDate().isBefore(LocalDate.now(ZoneId.of("Asia/Kolkata"))) ? goal.getEndDate() : LocalDate.now(ZoneId.of("Asia/Kolkata"));

        int expectedLogs = calculateExpectedLogs(habit, startDate, endDate);

        long completedLogs = habitLogRepository.countByHabitIdAndCompleted(habit.getId(), true);

        double completion = expectedLogs > 0
                ? Math.round((double) completedLogs / expectedLogs * 10000.0) / 100.0
                : 0;

        int currentStreak = calculateCurrentStreak(habit.getId());
        int longestStreak = calculateLongestStreak(habit.getId());
        int averageStreak = calculateAverageStreak(habit.getId());

        return HabitStats.builder()
                .habitId(habit.getId())
                .habitTitle(habit.getTitle())
                .completionPercentage(completion)
                .currentStreak(currentStreak)
                .longestStreak(longestStreak)
                .averageStreak(averageStreak)
                .totalCompleted((int) completedLogs)
                .totalExpected(expectedLogs)
                .build();
    }

    /**
     * Calculate expected logs based on frequency type and date range.
     */
    private int calculateExpectedLogs(Habit habit, LocalDate startDate, LocalDate endDate) {
        if (startDate.isAfter(endDate)) return 0;

        long totalDays = ChronoUnit.DAYS.between(startDate, endDate) + 1;

        return switch (habit.getFrequencyType()) {
            case DAILY -> (int) totalDays * habit.getTargetPerPeriod();
            case WEEKLY -> (int) (totalDays / 7 + 1) * habit.getTargetPerPeriod();
            case MONTHLY -> (int) (ChronoUnit.MONTHS.between(startDate, endDate) + 1) * habit.getTargetPerPeriod();
            case CUSTOM -> (int) totalDays * habit.getTargetPerPeriod();
        };
    }

    /**
     * Calculate goal progress: completed_logs / expected_logs * 100
     */
    public double calculateGoalProgress(Long goalId) {
        List<Habit> habits = habitRepository.findByGoalIdOrderByCreatedAtAsc(goalId);
        if (habits.isEmpty()) return 0;

        int totalExpected = 0;
        int totalCompleted = 0;

        for (Habit habit : habits) {
            totalExpected += habitLogRepository.countByHabitId(habit.getId());
            totalCompleted += habitLogRepository.countByHabitIdAndCompleted(habit.getId(), true);
        }

        return totalExpected > 0
                ? Math.round((double) totalCompleted / totalExpected * 10000.0) / 100.0
                : 0;
    }

    /**
     * Calculate habit completion percentage.
     */
    public double calculateHabitCompletion(Long habitId) {
        long total = habitLogRepository.countByHabitId(habitId);
        long completed = habitLogRepository.countByHabitIdAndCompleted(habitId, true);
        return total > 0 ? Math.round((double) completed / total * 10000.0) / 100.0 : 0;
    }

    /**
     * Calculate current consecutive streak of completed days.
     */
    public int calculateCurrentStreak(Long habitId) {
        List<HabitLog> logs = habitLogRepository.findByHabitIdAndCompletedTrueOrderByLogDateAsc(habitId);
        if (logs.isEmpty()) return 0;

        Set<LocalDate> completedDates = logs.stream()
                .map(HabitLog::getLogDate)
                .collect(Collectors.toSet());

        int streak = 0;
        LocalDate checkDate = LocalDate.now(ZoneId.of("Asia/Kolkata"));

        while (completedDates.contains(checkDate)) {
            streak++;
            checkDate = checkDate.minusDays(1);
        }

        return streak;
    }

    /**
     * Calculate longest ever streak.
     */
    public int calculateLongestStreak(Long habitId) {
        List<HabitLog> logs = habitLogRepository.findByHabitIdAndCompletedTrueOrderByLogDateAsc(habitId);
        if (logs.isEmpty()) return 0;

        int longestStreak = 1;
        int currentStreak = 1;

        for (int i = 1; i < logs.size(); i++) {
            LocalDate prev = logs.get(i - 1).getLogDate();
            LocalDate curr = logs.get(i).getLogDate();

            if (ChronoUnit.DAYS.between(prev, curr) == 1) {
                currentStreak++;
                longestStreak = Math.max(longestStreak, currentStreak);
            } else {
                currentStreak = 1;
            }
        }

        return longestStreak;
    }

    /**
     * Calculate average streak length.
     */
    public int calculateAverageStreak(Long habitId) {
        List<HabitLog> logs = habitLogRepository.findByHabitIdAndCompletedTrueOrderByLogDateAsc(habitId);
        if (logs.isEmpty()) return 0;

        List<Integer> streaks = new ArrayList<>();
        int currentStreak = 1;

        for (int i = 1; i < logs.size(); i++) {
            LocalDate prev = logs.get(i - 1).getLogDate();
            LocalDate curr = logs.get(i).getLogDate();

            if (ChronoUnit.DAYS.between(prev, curr) == 1) {
                currentStreak++;
            } else {
                streaks.add(currentStreak);
                currentStreak = 1;
            }
        }
        streaks.add(currentStreak);

        return (int) streaks.stream().mapToInt(Integer::intValue).average().orElse(0);
    }

    /**
     * Calculate weekly trends for the last N weeks.
     */
    private List<WeeklyTrend> calculateWeeklyTrends(List<Habit> habits, int weeks) {
        List<WeeklyTrend> trends = new ArrayList<>();
        List<Long> habitIds = habits.stream().map(Habit::getId).toList();

        if (habitIds.isEmpty()) return trends;

        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d");

        for (int i = weeks - 1; i >= 0; i--) {
            LocalDate weekEnd = today.minusWeeks(i);
            LocalDate weekStart = weekEnd.minusDays(6);

            List<HabitLog> weekLogs = habitLogRepository.findByHabitIdInAndLogDateBetween(
                    habitIds, weekStart, weekEnd);

            int completed = (int) weekLogs.stream().filter(HabitLog::getCompleted).count();
            int total = weekLogs.size();
            double rate = total > 0 ? Math.round((double) completed / total * 10000.0) / 100.0 : 0;

            trends.add(WeeklyTrend.builder()
                    .weekLabel(weekStart.format(formatter) + " - " + weekEnd.format(formatter))
                    .completionRate(rate)
                    .completedCount(completed)
                    .totalCount(total)
                    .build());
        }

        return trends;
    }

    /**
     * Calculate heatmap data (GitHub-style) for the last 365 days.
     */
    private Map<String, Integer> calculateHeatmapData(List<Habit> habits) {
        Map<String, Integer> heatmap = new LinkedHashMap<>();
        List<Long> habitIds = habits.stream().map(Habit::getId).toList();

        if (habitIds.isEmpty()) return heatmap;

        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        LocalDate startDate = today.minusDays(364);

        List<Object[]> results = habitLogRepository.countCompletedByDateRange(
                habitIds, startDate, today);

        // Initialize all days with 0
        for (LocalDate date = startDate; !date.isAfter(today); date = date.plusDays(1)) {
            heatmap.put(date.toString(), 0);
        }

        // Fill in actual counts
        for (Object[] row : results) {
            LocalDate date = (LocalDate) row[0];
            Long count = (Long) row[1];
            heatmap.put(date.toString(), count.intValue());
        }

        return heatmap;
    }
}
