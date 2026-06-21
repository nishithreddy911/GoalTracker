package com.goalflow.repository;

import com.goalflow.entity.Goal;
import com.goalflow.enums.GoalStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GoalRepository extends JpaRepository<Goal, Long> {

    Page<Goal> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Page<Goal> findByUserIdAndStatusOrderByCreatedAtDesc(Long userId, GoalStatus status, Pageable pageable);

    @Query("SELECT g FROM Goal g WHERE g.user.id = :userId AND " +
           "(LOWER(g.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(g.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Goal> searchByUserIdAndKeyword(@Param("userId") Long userId,
                                        @Param("search") String search,
                                        Pageable pageable);

    Optional<Goal> findByIdAndUserId(Long id, Long userId);

    List<Goal> findByUserIdAndStatus(Long userId, GoalStatus status);

    long countByUserIdAndStatus(Long userId, GoalStatus status);
}
