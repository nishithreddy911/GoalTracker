package com.goalflow.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeeklyTrend {
    private String weekLabel;    // e.g., "Week 1", "Jun 2-8"
    private double completionRate;
    private int completedCount;
    private int totalCount;
}
