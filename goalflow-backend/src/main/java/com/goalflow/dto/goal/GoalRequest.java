package com.goalflow.dto.goal;

import com.goalflow.enums.DurationUnit;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;
import com.goalflow.dto.habit.AttendanceWindowRequest;
import com.goalflow.enums.AttendanceLevel;

@Data
public class GoalRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title must be at most 200 characters")
    private String title;

    private String description;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "Duration value is required")
    @Positive(message = "Duration value must be positive")
    private Integer durationValue;

    @NotNull(message = "Duration unit is required")
    private DurationUnit durationUnit;

    @NotNull(message = "Attendance level is required")
    private AttendanceLevel attendanceLevel;

    @Valid
    private List<AttendanceWindowRequest> attendanceWindows;
}
