package com.veylora.controller;

import com.veylora.dto.dashboard.DashboardResponse;
import com.veylora.entity.User;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.DashboardService;
import com.veylora.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Aggregated customer dashboard overview endpoint")
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @GetMapping
    @Operation(summary = "Get aggregated dashboard data for the logged-in user")
    public ResponseEntity<DashboardResponse> getDashboard() {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(dashboardService.getDashboard(user));
    }
}
