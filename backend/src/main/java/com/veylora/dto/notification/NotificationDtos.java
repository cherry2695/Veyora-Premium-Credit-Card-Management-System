package com.veylora.dto.notification;

import com.veylora.enums.NotificationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class NotificationDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NotificationResponse {
        private Long id;
        private Long userId;
        private String title;
        private String message;
        private NotificationType notificationType;
        private boolean read;
        private Instant readAt;
        private Instant createdAt;
    }

    @Data
    public static class CreateNotificationRequest {
        @NotNull(message = "User ID is required.")
        private Long userId;

        @NotBlank(message = "Title is required.")
        private String title;

        @NotBlank(message = "Message is required.")
        private String message;

        @NotNull(message = "Notification type is required.")
        private NotificationType notificationType;
    }
}
