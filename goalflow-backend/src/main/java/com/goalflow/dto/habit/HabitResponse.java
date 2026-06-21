package com.goalflow.dto.habit;

import com.goalflow.enums.FrequencyType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HabitResponse {
    private Long id;
    private Long goalId;
    private String title;
    private String description;
    private FrequencyType frequencyType;
    private Integer targetPerPeriod;
    private Integer editableCount;
    private LocalDateTime createdAt;
    private double completionPercentage;
    private int currentStreak;
}
