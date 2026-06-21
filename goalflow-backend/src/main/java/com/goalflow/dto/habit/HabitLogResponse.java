package com.goalflow.dto.habit;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HabitLogResponse {
    private Long id;
    private Long habitId;
    private LocalDate logDate;
    private Boolean completed;
    private String notes;
}
