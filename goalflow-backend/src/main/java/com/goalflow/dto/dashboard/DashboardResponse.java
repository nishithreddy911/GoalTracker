package com.goalflow.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private Long goalId;
    private String goalTitle;
    private double overallProgress;

    // Per-habit stats
    private List<HabitStats> habitStats;

    // Attendance summary
    private int totalExpectedDays;
    private int completedDays;
    private int missedDays;
    private double successRate;

    // Weekly trend (last 12 weeks)
    private List<WeeklyTrend> weeklyTrends;

    // Monthly heatmap data (date -> completion count)
    private Map<String, Integer> heatmapData;
}
