package com.bootcamp.backend.dto.response;

import com.bootcamp.backend.entity.NotificationType;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationResponse {
    private Integer id;
    private String title;
    private String message;
    private NotificationType type;
    private Integer referenceId;
    private Boolean isRead;
    private LocalDateTime createdAt;
}