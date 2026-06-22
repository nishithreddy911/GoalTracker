package com.goalflow.controller;

import com.goalflow.dto.goal.GoalRequest;
import com.goalflow.dto.goal.GoalResponse;
import com.goalflow.dto.goal.GoalUpdateRequest;
import com.goalflow.enums.GoalStatus;
import com.goalflow.security.CustomUserDetails;
import com.goalflow.service.GoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.goalflow.dto.habit.AttendanceWindowRequest;
import com.goalflow.dto.habit.AttendanceWindowResponse;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
public class GoalController {

    private final GoalService goalService;

    @PostMapping
    public ResponseEntity<GoalResponse> createGoal(@AuthenticationPrincipal CustomUserDetails user,
                                                     @Valid @RequestBody GoalRequest request) {
        return new ResponseEntity<>(goalService.createGoal(user.getId(), request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<Page<GoalResponse>> getGoals(@AuthenticationPrincipal CustomUserDetails user,
                                                        @RequestParam(required = false) GoalStatus status,
                                                        @RequestParam(required = false) String search,
                                                        @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(goalService.getGoals(user.getId(), status, search, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GoalResponse> getGoal(@AuthenticationPrincipal CustomUserDetails user,
                                                  @PathVariable Long id) {
        return ResponseEntity.ok(goalService.getGoalById(user.getId(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalResponse> updateGoal(@AuthenticationPrincipal CustomUserDetails user,
                                                     @PathVariable Long id,
                                                     @Valid @RequestBody GoalUpdateRequest request) {
        return ResponseEntity.ok(goalService.updateGoal(user.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(@AuthenticationPrincipal CustomUserDetails user,
                                            @PathVariable Long id) {
        goalService.deleteGoal(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/archive")
    public ResponseEntity<GoalResponse> archiveGoal(@AuthenticationPrincipal CustomUserDetails user,
                                                      @PathVariable Long id) {
        return ResponseEntity.ok(goalService.archiveGoal(user.getId(), id));
    }

    // ========== Attendance Windows ==========

    @PostMapping("/{id}/windows")
    public ResponseEntity<GoalResponse> setAttendanceWindows(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody List<AttendanceWindowRequest> windows) {
        return new ResponseEntity<>(goalService.setAttendanceWindows(user.getId(), id, windows), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/windows")
    public ResponseEntity<List<AttendanceWindowResponse>> getAttendanceWindows(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {
        return ResponseEntity.ok(goalService.getAttendanceWindows(user.getId(), id));
    }
}
