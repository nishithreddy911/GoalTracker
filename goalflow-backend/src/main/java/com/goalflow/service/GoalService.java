package com.goalflow.service;

import com.goalflow.dto.goal.GoalRequest;
import com.goalflow.dto.goal.GoalResponse;
import com.goalflow.dto.goal.GoalUpdateRequest;
import com.goalflow.dto.habit.AttendanceWindowRequest;
import com.goalflow.dto.habit.AttendanceWindowResponse;
import com.goalflow.entity.AttendanceWindow;
import com.goalflow.entity.Goal;
import com.goalflow.entity.User;
import com.goalflow.enums.GoalStatus;
import com.goalflow.exception.BadRequestException;
import com.goalflow.exception.ResourceNotFoundException;
import com.goalflow.repository.AttendanceWindowRepository;
import com.goalflow.repository.GoalRepository;
import com.goalflow.repository.HabitRepository;
import com.goalflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GoalService {

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;
    private final HabitRepository habitRepository;
    private final AttendanceWindowRepository attendanceWindowRepository;

    private static final int MAX_WINDOWS = 5;

    /**
     * Create a new goal. Duration is set once and cannot be modified.
     * Optionally sets attendance windows.
     */
    @Transactional
    public GoalResponse createGoal(Long userId, GoalRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Goal goal = Goal.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .startDate(request.getStartDate())
                .durationValue(request.getDurationValue())
                .durationUnit(request.getDurationUnit())
                .status(GoalStatus.NOT_STARTED)
                .build();

        // endDate is calculated in @PrePersist
        goal = goalRepository.save(goal);

        // Save attendance windows if provided
        if (request.getAttendanceWindows() != null && !request.getAttendanceWindows().isEmpty()) {
            validateAndSaveWindows(goal, request.getAttendanceWindows());
        }

        return mapToResponse(goal);
    }

    /**
     * Set attendance windows for an existing goal.
     * Only allowed once — if windows already exist, throw an error.
     */
    @Transactional
    public GoalResponse setAttendanceWindows(Long userId, Long goalId, List<AttendanceWindowRequest> windowRequests) {
        Goal goal = findGoalByIdAndUser(goalId, userId);

        if (attendanceWindowRepository.existsByGoalId(goalId)) {
            throw new BadRequestException("Attendance windows are already configured and cannot be changed.");
        }

        validateAndSaveWindows(goal, windowRequests);
        return mapToResponse(goal);
    }

    /**
     * Get attendance windows for a goal.
     */
    public List<AttendanceWindowResponse> getAttendanceWindows(Long userId, Long goalId) {
        findGoalByIdAndUser(goalId, userId);
        return attendanceWindowRepository.findByGoalId(goalId)
                .stream()
                .map(this::mapToWindowResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get all goals for a user with pagination and optional status filter.
     */
    public Page<GoalResponse> getGoals(Long userId, GoalStatus status, String search, Pageable pageable) {
        Page<Goal> goals;

        if (search != null && !search.isBlank()) {
            goals = goalRepository.searchByUserIdAndKeyword(userId, search, pageable);
        } else if (status != null) {
            goals = goalRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, status, pageable);
        } else {
            goals = goalRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        }

        return goals.map(this::mapToResponse);
    }

    /**
     * Get a single goal by ID (owned by the user).
     */
    public GoalResponse getGoalById(Long userId, Long goalId) {
        Goal goal = findGoalByIdAndUser(goalId, userId);
        return mapToResponse(goal);
    }

    /**
     * Update goal - only title, description, and status can be changed.
     * Duration fields are immutable after creation.
     */
    @Transactional
    public GoalResponse updateGoal(Long userId, Long goalId, GoalUpdateRequest request) {
        Goal goal = findGoalByIdAndUser(goalId, userId);

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            goal.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            goal.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            goal.setStatus(request.getStatus());
        }

        goal = goalRepository.save(goal);
        return mapToResponse(goal);
    }

    /**
     * Delete a goal and all associated habits/logs.
     */
    @Transactional
    public void deleteGoal(Long userId, Long goalId) {
        Goal goal = findGoalByIdAndUser(goalId, userId);
        goalRepository.delete(goal);
    }

    /**
     * Archive a goal.
     */
    @Transactional
    public GoalResponse archiveGoal(Long userId, Long goalId) {
        Goal goal = findGoalByIdAndUser(goalId, userId);
        goal.setStatus(GoalStatus.ARCHIVED);
        goal = goalRepository.save(goal);
        return mapToResponse(goal);
    }

    /**
     * Find goal ensuring it belongs to the user.
     */
    public Goal findGoalByIdAndUser(Long goalId, Long userId) {
        return goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal", "id", goalId));
    }

    /**
     * Validate window requests and persist them for the goal.
     */
    private void validateAndSaveWindows(Goal goal, List<AttendanceWindowRequest> windowRequests) {
        if (windowRequests.size() > MAX_WINDOWS) {
            throw new BadRequestException("Maximum " + MAX_WINDOWS + " attendance windows allowed.");
        }

        for (AttendanceWindowRequest wr : windowRequests) {
            if (wr.getStartTime().equals(wr.getEndTime())) {
                throw new BadRequestException("Start time and end time cannot be the same.");
            }
        }

        List<AttendanceWindow> windows = windowRequests.stream()
                .map(wr -> AttendanceWindow.builder()
                        .goal(goal)
                        .startTime(wr.getStartTime())
                        .endTime(wr.getEndTime())
                        .build())
                .collect(Collectors.toList());

        attendanceWindowRepository.saveAll(windows);
        
        if(goal.getAttendanceWindows() == null) {
            goal.setAttendanceWindows(new java.util.ArrayList<>());
        }
        goal.getAttendanceWindows().addAll(windows);
    }

    private GoalResponse mapToResponse(Goal goal) {
        int habitCount = (int) habitRepository.countByGoalId(goal.getId());

        List<AttendanceWindowResponse> windowResponses = goal.getAttendanceWindows() != null
                ? goal.getAttendanceWindows().stream()
                    .map(this::mapToWindowResponse)
                    .collect(Collectors.toList())
                : Collections.emptyList();

        return GoalResponse.builder()
                .id(goal.getId())
                .title(goal.getTitle())
                .description(goal.getDescription())
                .startDate(goal.getStartDate())
                .durationValue(goal.getDurationValue())
                .durationUnit(goal.getDurationUnit())
                .endDate(goal.getEndDate())
                .status(goal.getStatus())
                .createdAt(goal.getCreatedAt())
                .habitCount(habitCount)
                .attendanceWindows(windowResponses)
                .build();
    }

    private AttendanceWindowResponse mapToWindowResponse(AttendanceWindow window) {
        return AttendanceWindowResponse.builder()
                .id(window.getId())
                .startTime(window.getStartTime())
                .endTime(window.getEndTime())
                .build();
    }
}
