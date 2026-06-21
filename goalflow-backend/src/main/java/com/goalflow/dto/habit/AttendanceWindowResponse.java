package com.goalflow.dto.habit;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceWindowResponse {
    private Long id;
    private LocalTime startTime;
    private LocalTime endTime;
}
