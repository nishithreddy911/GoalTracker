package com.goalflow.entity;

import com.goalflow.enums.DurationUnit;
import com.goalflow.enums.GoalStatus;
import com.goalflow.enums.AttendanceLevel;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "goals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "duration_value", nullable = false)
    private Integer durationValue;

    @Enumerated(EnumType.STRING)
    @Column(name = "duration_unit", nullable = false, length = 20)
    private DurationUnit durationUnit;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "attendance_level", length = 20)
    @Builder.Default
    private AttendanceLevel attendanceLevel = AttendanceLevel.GOAL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private GoalStatus status = GoalStatus.NOT_STARTED;

    @OneToMany(mappedBy = "goal", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Habit> habits = new ArrayList<>();

    @OneToMany(mappedBy = "goal", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<AttendanceWindow> attendanceWindows = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /**
     * Calculate end date from start date and duration.
     * Called before persist to set endDate automatically.
     */
    @PrePersist
    public void calculateEndDate() {
        if (startDate != null && durationValue != null && durationUnit != null) {
            this.endDate = switch (durationUnit) {
                case DAYS -> startDate.plusDays(durationValue);
                case WEEKS -> startDate.plusWeeks(durationValue);
                case MONTHS -> startDate.plusMonths(durationValue);
                case YEARS -> startDate.plusYears(durationValue);
            };
        }
    }
}
