package com.goalflow.dto.goal;

import com.goalflow.enums.GoalStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GoalUpdateRequest {

    private String title;
    private String description;

    @NotNull(message = "Status is required")
    private GoalStatus status;
}
