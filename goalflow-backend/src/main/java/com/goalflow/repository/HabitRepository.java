package com.goalflow.repository;

import com.goalflow.entity.Habit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HabitRepository extends JpaRepository<Habit, Long> {

    List<Habit> findByGoalIdOrderByCreatedAtAsc(Long goalId);

    long countByGoalId(Long goalId);
}
