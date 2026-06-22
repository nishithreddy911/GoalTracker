package com.goalflow.service;

import com.goalflow.dto.habit.*;
import com.goalflow.entity.AttendanceWindow;
import com.goalflow.entity.Goal;
import com.goalflow.entity.Habit;
import com.goalflow.entity.HabitLog;
import com.goalflow.enums.GoalStatus;
import com.goalflow.exception.BadRequestException;
import com.goalflow.exception.ResourceNotFoundException;
import com.goalflow.repository.HabitLogRepository;
import com.goalflow.repository.HabitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HabitService {

    private final HabitRepository habitRepository;
    private final HabitLogRepository habitLogRepository;
    private final GoalService goalService;

    /**
     * Create a new habit under a goal.
     */
    @Transactional
    public HabitResponse createHabit(Long userId, HabitRequest request) {
        Goal goal = goalService.findGoalByIdAndUser(request.getGoalId(), userId);

        // Goal must be manually started by the user — no auto-transition here

        Habit habit = Habit.builder()
                .goal(goal)
                .title(request.getTitle())
                .description(request.getDescription())
                .frequencyType(request.getFrequencyType())
                .targetPerPeriod(request.getTargetPerPeriod())
                .icon(request.getIcon() != null && !request.getIcon().isBlank() ? request.getIcon() : "task_alt")
                .editableCount(1) // Can be edited once
                .build();

        final Habit savedHabit = habitRepository.save(habit);

        // Save attendance windows if provided and goal attendance level is HABIT
        if (goal.getAttendanceLevel() == com.goalflow.enums.AttendanceLevel.HABIT &&
            request.getAttendanceWindows() != null && !request.getAttendanceWindows().isEmpty()) {
            
            if (request.getAttendanceWindows().size() > 5) {
                throw new BadRequestException("Maximum 5 attendance windows allowed.");
            }

            for (AttendanceWindowRequest wr : request.getAttendanceWindows()) {
                if (wr.getStartTime().equals(wr.getEndTime())) {
                    throw new BadRequestException("Start time and end time cannot be the same.");
                }
            }

            List<AttendanceWindow> windows = request.getAttendanceWindows().stream()
                    .map(wr -> AttendanceWindow.builder()
                            .habit(savedHabit)
                            .startTime(wr.getStartTime())
                            .endTime(wr.getEndTime())
                            .build())
                    .collect(Collectors.toList());

            // You might need an AttendanceWindowRepository here, or just let cascade save it
            if(savedHabit.getAttendanceWindows() == null) {
                savedHabit.setAttendanceWindows(new java.util.ArrayList<>());
            }
            savedHabit.getAttendanceWindows().addAll(windows);
            return mapToResponse(habitRepository.save(savedHabit));
        }

        return mapToResponse(savedHabit);
    }

    /**
     * Get all habits for a goal.
     */
    public List<HabitResponse> getHabitsByGoalId(Long userId, Long goalId) {
        // Verify goal ownership
        goalService.findGoalByIdAndUser(goalId, userId);

        return habitRepository.findByGoalIdOrderByCreatedAtAsc(goalId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get a single habit.
     */
    public HabitResponse getHabitById(Long userId, Long habitId) {
        Habit habit = findHabitByIdAndUser(habitId, userId);
        return mapToResponse(habit);
    }

    /**
     * Edit habit details — allowed only once.
     * After one edit, editableCount drops to 0 and further edits are blocked.
     */
    @Transactional
    public HabitResponse updateHabit(Long userId, Long habitId, HabitUpdateRequest request) {
        Habit habit = findHabitByIdAndUser(habitId, userId);

        if (habit.getEditableCount() <= 0) {
            throw new BadRequestException("Habit can only be edited once.");
        }

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            habit.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            habit.setDescription(request.getDescription());
        }

        habit.setEditableCount(0); // One-time edit consumed
        habit = habitRepository.save(habit);
        return mapToResponse(habit);
    }

    /**
     * Delete a habit.
     */
    @Transactional
    public void deleteHabit(Long userId, Long habitId) {
        Habit habit = findHabitByIdAndUser(habitId, userId);
        habitRepository.delete(habit);
    }

    /**
     * Log habit attendance for a specific date.
     * Enforces attendance windows from the Goal: if windows are configured, the current time
     * must fall within at least one window.
     */
    @Transactional
    public HabitLogResponse logHabit(Long userId, Long habitId, HabitLogRequest request) {
        Habit habit = findHabitByIdAndUser(habitId, userId);

        // Enforce attendance window check
        List<AttendanceWindow> windows = habit.getGoal().getAttendanceLevel() == com.goalflow.enums.AttendanceLevel.HABIT 
                                         ? habit.getAttendanceWindows() 
                                         : habit.getGoal().getAttendanceWindows();
        if (windows != null && !windows.isEmpty()) {
            LocalTime now = LocalTime.now(ZoneId.of("Asia/Kolkata"));
            boolean withinWindow = windows.stream()
                    .anyMatch(w -> isTimeWithinWindow(now, w.getStartTime(), w.getEndTime()));
            if (!withinWindow) {
                String windowDesc = windows.stream()
                        .map(w -> w.getStartTime() + " – " + w.getEndTime())
                        .collect(Collectors.joining(", "));
                throw new BadRequestException(
                        "Outside attendance window. Allowed windows: " + windowDesc);
            }
        }

        // Check if log already exists for this date
        Optional<HabitLog> existingLog = habitLogRepository.findByHabitIdAndLogDate(habitId, request.getLogDate());

        HabitLog log;
        if (existingLog.isPresent()) {
            log = existingLog.get();
            log.setCompleted(request.getCompleted());
            log.setNotes(request.getNotes());
        } else {
            log = HabitLog.builder()
                    .habit(habit)
                    .logDate(request.getLogDate())
                    .completed(request.getCompleted())
                    .notes(request.getNotes())
                    .build();
        }

        log = habitLogRepository.save(log);
        return mapToLogResponse(log);
    }

    /**
     * Get habit logs with pagination.
     */
    public Page<HabitLogResponse> getHabitLogs(Long userId, Long habitId, Pageable pageable) {
        findHabitByIdAndUser(habitId, userId);
        return habitLogRepository.findByHabitIdOrderByLogDateDesc(habitId, pageable)
                .map(this::mapToLogResponse);
    }

    /**
     * Get habit logs between dates.
     */
    public List<HabitLogResponse> getHabitLogsBetween(Long userId, Long habitId, LocalDate start, LocalDate end) {
        findHabitByIdAndUser(habitId, userId);
        return habitLogRepository.findByHabitIdAndLogDateBetweenOrderByLogDateAsc(habitId, start, end)
                .stream()
                .map(this::mapToLogResponse)
                .collect(Collectors.toList());
    }

    // ========== Private helpers ==========

    /**
     * Check if a given time falls within a window.
     * Handles overnight windows (e.g., 23:00 – 01:00).
     */
    private boolean isTimeWithinWindow(LocalTime time, LocalTime start, LocalTime end) {
        if (start.isBefore(end) || start.equals(end)) {
            // Normal window: e.g., 13:00 – 14:00
            return !time.isBefore(start) && !time.isAfter(end);
        } else {
            // Overnight window: e.g., 23:00 – 01:00
            return !time.isBefore(start) || !time.isAfter(end);
        }
    }

    /**
     * Find habit ensuring it belongs to a goal owned by the user.
     */
    private Habit findHabitByIdAndUser(Long habitId, Long userId) {
        Habit habit = habitRepository.findById(habitId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit", "id", habitId));

        // Verify the goal belongs to the user
        goalService.findGoalByIdAndUser(habit.getGoal().getId(), userId);

        return habit;
    }

    private HabitResponse mapToResponse(Habit habit) {
        long totalLogs = habitLogRepository.countByHabitId(habit.getId());
        long completedLogs = habitLogRepository.countByHabitIdAndCompleted(habit.getId(), true);
        double completion = totalLogs > 0 ? (double) completedLogs / totalLogs * 100 : 0;

        // Calculate current streak
        int currentStreak = calculateCurrentStreak(habit.getId());

        List<AttendanceWindowResponse> windowResponses = habit.getAttendanceWindows() != null
                ? habit.getAttendanceWindows().stream()
                    .map(w -> AttendanceWindowResponse.builder()
                            .id(w.getId())
                            .startTime(w.getStartTime())
                            .endTime(w.getEndTime())
                            .build())
                    .collect(Collectors.toList())
                : java.util.Collections.emptyList();

        return HabitResponse.builder()
                .id(habit.getId())
                .goalId(habit.getGoal().getId())
                .title(habit.getTitle())
                .description(habit.getDescription())
                .frequencyType(habit.getFrequencyType())
                .targetPerPeriod(habit.getTargetPerPeriod())
                .editableCount(habit.getEditableCount())
                .createdAt(habit.getCreatedAt())
                .completionPercentage(Math.round(completion * 100.0) / 100.0)
                .currentStreak(currentStreak)
                .icon(habit.getIcon())
                .attendanceWindows(windowResponses)
                .build();
    }

    private HabitLogResponse mapToLogResponse(HabitLog log) {
        return HabitLogResponse.builder()
                .id(log.getId())
                .habitId(log.getHabit().getId())
                .logDate(log.getLogDate())
                .completed(log.getCompleted())
                .notes(log.getNotes())
                .build();
    }

    /**
     * Calculate current consecutive streak of completed days.
     */
    public int calculateCurrentStreak(Long habitId) {
        List<HabitLog> logs = habitLogRepository.findByHabitIdAndCompletedTrueOrderByLogDateAsc(habitId);
        if (logs.isEmpty()) return 0;

        int streak = 0;
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        LocalDate checkDate = today;

        // Build a set of completed dates for O(1) lookup
        var completedDates = logs.stream()
                .map(HabitLog::getLogDate)
                .collect(Collectors.toSet());

        while (completedDates.contains(checkDate)) {
            streak++;
            checkDate = checkDate.minusDays(1);
        }

        return streak;
    }
}
