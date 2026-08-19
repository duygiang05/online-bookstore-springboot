package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.NotificationResponse;
import com.bootcamp.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    // 1. Lấy danh sách thông báo của tôi
    @GetMapping
    public ApiResponse<List<NotificationResponse>> getMyNotifications() {
        return ApiResponse.success(notificationService.getMyNotifications());
    }

    // 2. Lấy số lượng thông báo chưa đọc (để render Badge chuông)
    @GetMapping("/unread-count")
    public ApiResponse<Long> getUnreadCount() {
        return ApiResponse.success(notificationService.getUnreadCount());
    }

    // 3. Đánh dấu đã đọc 1 thông báo
    @PatchMapping("/{id}/read")
    public ApiResponse<String> markAsRead(@PathVariable Integer id) {
        notificationService.markAsRead(id);
        return ApiResponse.success("Đã đọc thông báo");
    }

    // 4. Đánh dấu đã đọc tất cả thông báo
    @PatchMapping("/read-all")
    public ApiResponse<String> markAllAsRead() {
        notificationService.markAllAsRead();
        return ApiResponse.success("Đã đánh dấu đọc tất cả");
    }
}