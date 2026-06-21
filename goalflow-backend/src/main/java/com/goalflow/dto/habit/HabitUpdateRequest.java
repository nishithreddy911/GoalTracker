package com.goalflow.dto.habit;

import lombok.Data;

@Data
public class HabitUpdateRequest {
    private String title;
    private String description;
}
