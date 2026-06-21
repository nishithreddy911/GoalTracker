package com.goalflow.controller;

import com.goalflow.dto.habit.*;
import com.goalflow.security.CustomUserDetails;
import com.goalflow.service.HabitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HabitController {

    private final HabitService habitService;

    @PostMapping("/habits")
    public ResponseEntity<HabitResponse> createHabit(@AuthenticationPrincipal CustomUserDetails user,
                                                      @Valid @RequestBody HabitRequest request) {
        return new ResponseEntity<>(habitService.createHabit(user.getId(), request), HttpStatus.CREATED);
    }

    @GetMapping("/goals/{goalId}/habits")
    public ResponseEntity<List<HabitResponse>> getHabits(@AuthenticationPrincipal CustomUserDetails user,
                                                          @PathVariable Long goalId) {
        return ResponseEntity.ok(habitService.getHabitsByGoalId(user.getId(), goalId));
    }

    @GetMapping("/habits/{id}")
    public ResponseEntity<HabitResponse> getHabit(@AuthenticationPrincipal CustomUserDetails user,
                                                    @PathVariable Long id) {
        return ResponseEntity.ok(habitService.getHabitById(user.getId(), id));
    }

    @PutMapping("/habits/{id}")
    public ResponseEntity<HabitResponse> updateHabit(@AuthenticationPrincipal CustomUserDetails user,
                                                      @PathVariable Long id,
                                                      @RequestBody HabitUpdateRequest request) {
        return ResponseEntity.ok(habitService.updateHabit(user.getId(), id, request));
    }

    @DeleteMapping("/habits/{id}")
    public ResponseEntity<Void> deleteHabit(@AuthenticationPrincipal CustomUserDetails user,
                                             @PathVariable Long id) {
        habitService.deleteHabit(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/habits/{id}/log")
    public ResponseEntity<HabitLogResponse> logHabit(@AuthenticationPrincipal CustomUserDetails user,
                                                      @PathVariable Long id,
                                                      @Valid @RequestBody HabitLogRequest request) {
        return new ResponseEntity<>(habitService.logHabit(user.getId(), id, request), HttpStatus.CREATED);
    }

    @GetMapping("/habits/{id}/logs")
    public ResponseEntity<Page<HabitLogResponse>> getHabitLogs(@AuthenticationPrincipal CustomUserDetails user,
                                                                @PathVariable Long id,
                                                                @PageableDefault(size = 30) Pageable pageable) {
        return ResponseEntity.ok(habitService.getHabitLogs(user.getId(), id, pageable));
    }

    @GetMapping("/habits/{id}/logs/range")
    public ResponseEntity<List<HabitLogResponse>> getHabitLogsByRange(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(habitService.getHabitLogsBetween(user.getId(), id, start, end));
    }

}
