package com.goalflow.dto.habit;

import com.goalflow.enums.FrequencyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import jakarta.validation.Valid;
import lombok.Data;
import java.util.List;

@Data
public class HabitRequest {

    @NotNull(message = "Goal ID is required")
    private Long goalId;

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title must be at most 200 characters")
    private String title;

    private String description;

    @NotNull(message = "Frequency type is required")
    private FrequencyType frequencyType;

    @NotNull(message = "Target per period is required")
    @Positive(message = "Target per period must be positive")
    private Integer targetPerPeriod;

    private String icon;

    @Valid
    private List<AttendanceWindowRequest> attendanceWindows;
}
