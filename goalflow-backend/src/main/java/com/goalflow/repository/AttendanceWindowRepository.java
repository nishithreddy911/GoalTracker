package com.goalflow.repository;

import com.goalflow.entity.AttendanceWindow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttendanceWindowRepository extends JpaRepository<AttendanceWindow, Long> {

    List<AttendanceWindow> findByGoalId(Long goalId);

    boolean existsByGoalId(Long goalId);
}
