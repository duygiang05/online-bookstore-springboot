package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.response.NotificationResponse;
import com.bootcamp.backend.entity.Notification;
import com.bootcamp.backend.entity.NotificationType;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.NotificationMapper;
import com.bootcamp.backend.repository.NotificationRepository;
import com.bootcamp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;
    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;

    // 1. Lấy tất cả thông báo của user đang đăng nhập
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications() {
        User currentUser = currentUserService.getCurrentUser();
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(notificationMapper::toResponse)
                .collect(Collectors.toList());
    }

    // 2. Đếm số lượng thông báo chưa đọc
    @Transactional(readOnly = true)
    public long getUnreadCount() {
        User currentUser = currentUserService.getCurrentUser();
        return notificationRepository.countByUserIdAndIsReadFalse(currentUser.getId());
    }

    // 3. Đánh dấu 1 thông báo là đã đọc
    @Transactional
    public void markAsRead(Integer notificationId) {
        User currentUser = currentUserService.getCurrentUser();
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new AppException(ErrorCode.NOTIFICATION_NOT_FOUND));

        if (!notification.getUserId().equals(currentUser.getId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    // 4. Đánh dấu tất cả thông báo là đã đọc
    @Transactional
    public void markAllAsRead() {
        User currentUser = currentUserService.getCurrentUser();
        notificationRepository.markAllAsReadByUserId(currentUser.getId());
    }

    // ================= HELPER METHODS DÙNG CHO CÁC SERVICE KHÁC GỌI =================

    // Gửi thông báo cho 1 User cụ thể
    @Transactional
    public void sendNotification(Integer userId, String title, String message, NotificationType type, Integer refId) {
        Notification notification = Notification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .type(type)
                .referenceId(refId)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }

    // Gửi thông báo tới toàn bộ người dùng (Dùng khi có Voucher/Promotion khủng toàn sàn)
    @Transactional
    public void broadcastNotification(String title, String message, NotificationType type, Integer refId) {
        List<User> allUsers = userRepository.findAll();
        List<Notification> notifications = allUsers.stream()
                .map(user -> Notification.builder()
                        .userId(user.getId())
                        .title(title)
                        .message(message)
                        .type(type)
                        .referenceId(refId)
                        .isRead(false)
                        .build())
                .collect(Collectors.toList());
        notificationRepository.saveAll(notifications);
    }
}