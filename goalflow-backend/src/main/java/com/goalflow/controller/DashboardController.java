package com.goalflow.controller;

import com.goalflow.dto.dashboard.DashboardResponse;
import com.goalflow.security.CustomUserDetails;
import com.goalflow.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/{goalId}")
    public ResponseEntity<DashboardResponse> getDashboard(@AuthenticationPrincipal CustomUserDetails user,
                                                           @PathVariable Long goalId) {
        return ResponseEntity.ok(dashboardService.getDashboard(user.getId(), goalId));
    }
}
