package com.veylora.controller;

import com.veylora.dto.common.MessageResponse;
import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.notification.NotificationDtos.NotificationResponse;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "In-app notification feed and read status management")
public class NotificationController {

    private final NotificationService notificationService;
    private final SecurityContextHelper securityHelper;

    @GetMapping
    @Operation(summary = "Get logged-in user's notifications (paginated)")
    public ResponseEntity<PagedResponse<NotificationResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(
                notificationService.getUserNotifications(securityHelper.getCurrentUserId(), PageableUtils.of(page, size))
        );
    }

    @GetMapping("/unread")
    @Operation(summary = "Get unread notifications")
    public ResponseEntity<List<NotificationResponse>> unread() {
        return ResponseEntity.ok(notificationService.getUnreadNotifications(securityHelper.getCurrentUserId()));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<NotificationResponse> markRead(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markAsRead(securityHelper.getCurrentUserId(), id));
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<MessageResponse> markAllRead() {
        int count = notificationService.markAllAsRead(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(MessageResponse.builder()
                .success(true)
                .message("Marked " + count + " notification(s) as read.")
                .build());
    }
}
