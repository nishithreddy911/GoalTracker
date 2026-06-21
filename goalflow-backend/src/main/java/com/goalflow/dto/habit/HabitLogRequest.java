package com.goalflow.dto.habit;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class HabitLogRequest {

    @NotNull(message = "Log date is required")
    private LocalDate logDate;

    @NotNull(message = "Completed status is required")
    private Boolean completed;

    private String notes;
}
