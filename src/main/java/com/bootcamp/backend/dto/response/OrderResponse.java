package com.bootcamp.backend.dto.response;

import com.bootcamp.backend.entity.OrderStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {

    private Integer id;

    private BigDecimal totalAmount;

    private OrderStatus status;

    private String receiverName;

    private String receiverPhone;

    private String shippingAddress;

    private LocalDateTime createdAt;

    private List<OrderItemResponse> items;

}