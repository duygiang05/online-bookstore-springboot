package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Integer> {

    // Lấy danh sách thông báo của user mới nhất trước
    List<Notification> findByUserIdOrderByCreatedAtDesc(Integer userId);

    // Đếm số lượng thông báo chưa đọc (để hiển thị chuông đỏ badge)
    long countByUserIdAndIsReadFalse(Integer userId);

    // Đánh dấu tất cả thông báo của 1 user là đã đọc
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.userId = :userId AND n.isRead = false")
    int markAllAsReadByUserId(@Param("userId") Integer userId);
}