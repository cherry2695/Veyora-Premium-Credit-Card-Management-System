package com.veylora.dto.admin;

import com.veylora.enums.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;

public class AdminDtos {

    @Data
    public static class AdminReviewRequest {
        @Size(max = 500, message = "Review notes must be at most 500 characters.")
        private String notes;
    }

    @Data
    public static class AdminStatusUpdateRequest {
        @NotNull(message = "Status is required.")
        private ApplicationStatus status;

        @Size(max = 500)
        private String notes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlatformStatisticsResponse {
        private long totalUsers;
        private long totalApplications;
        private long pendingApplications;
        private long approvedApplications;
        private long rejectedApplications;
        private long documentsRequiredApplications;
        private long activeVirtualCards;
        private long totalTransactions;
        private BigDecimal totalSimulatedSpending;
        private Map<String, Long> applicationsByStatus;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuditLogResponse {
        private Long id;
        private Long actorUserId;
        private String actorEmail;
        private String action;
        private String entityType;
        private String entityId;
        private String details;
        private String ipAddress;
        private Instant createdAt;
    }
}
