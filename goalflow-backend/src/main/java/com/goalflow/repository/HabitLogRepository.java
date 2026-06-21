package com.goalflow.repository;

import com.goalflow.entity.HabitLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface HabitLogRepository extends JpaRepository<HabitLog, Long> {

    Optional<HabitLog> findByHabitIdAndLogDate(Long habitId, LocalDate logDate);

    List<HabitLog> findByHabitIdAndLogDateBetweenOrderByLogDateAsc(Long habitId, LocalDate start, LocalDate end);

    List<HabitLog> findByHabitIdOrderByLogDateAsc(Long habitId);

    List<HabitLog> findByHabitIdAndCompletedTrueOrderByLogDateAsc(Long habitId);

    Page<HabitLog> findByHabitIdOrderByLogDateDesc(Long habitId, Pageable pageable);

    long countByHabitIdAndCompleted(Long habitId, Boolean completed);

    long countByHabitId(Long habitId);

    @Query("SELECT hl FROM HabitLog hl WHERE hl.habit.id IN :habitIds AND hl.logDate BETWEEN :start AND :end ORDER BY hl.logDate ASC")
    List<HabitLog> findByHabitIdInAndLogDateBetween(@Param("habitIds") List<Long> habitIds,
                                                     @Param("start") LocalDate start,
                                                     @Param("end") LocalDate end);

    @Query("SELECT hl.logDate, COUNT(hl) FROM HabitLog hl " +
           "WHERE hl.habit.id IN :habitIds AND hl.completed = true AND hl.logDate BETWEEN :start AND :end " +
           "GROUP BY hl.logDate ORDER BY hl.logDate ASC")
    List<Object[]> countCompletedByDateRange(@Param("habitIds") List<Long> habitIds,
                                              @Param("start") LocalDate start,
                                              @Param("end") LocalDate end);
}
