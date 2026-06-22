package com.goalflow.dto.goal;

import com.goalflow.enums.DurationUnit;
import com.goalflow.enums.GoalStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import com.goalflow.dto.habit.AttendanceWindowResponse;
import com.goalflow.enums.AttendanceLevel;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoalResponse {
    private Long id;
    private String title;
    private String description;
    private LocalDate startDate;
    private Integer durationValue;
    private DurationUnit durationUnit;
    private LocalDate endDate;
    private GoalStatus status;
    private LocalDateTime createdAt;
    private int habitCount;
    private double progressPercentage;
    private AttendanceLevel attendanceLevel;
    private List<AttendanceWindowResponse> attendanceWindows;
}
