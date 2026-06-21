package com.goalflow.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HabitStats {
    private Long habitId;
    private String habitTitle;
    private double completionPercentage;
    private int currentStreak;
    private int longestStreak;
    private int averageStreak;
    private int totalCompleted;
    private int totalExpected;
}
