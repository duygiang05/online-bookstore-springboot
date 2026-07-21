package com.bootcamp.backend.entity;

public enum OrderStatus {
    PENDING,    // Chờ xử lý / Vừa đặt hàng thành công
    PROCESSING, // Đang đóng gói / Chuẩn bị hàng
    SHIPPED,    // Đã giao cho bên vận chuyển
    DELIVERED,  // Giao hàng thành công
    CANCELLED   // Đơn hàng đã bị hủy
}