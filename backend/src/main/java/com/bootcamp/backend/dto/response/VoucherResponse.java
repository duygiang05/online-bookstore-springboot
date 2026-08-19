package com.bootcamp.backend.dto.response;

import com.bootcamp.backend.entity.DiscountType;
import com.bootcamp.backend.entity.VoucherCategory;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VoucherResponse {
    private Integer id;
    private String code;              // Mã voucher (VD: FREESHIP, GIAM20K)
    private String title;             // Tên hiển thị (VD: Giảm 20k phí vận chuyển)
    private String description;       // Mô tả chi tiết điều kiện
    private VoucherCategory category; // ORDER_DISCOUNT hoặc SHIPPING_DISCOUNT
    private DiscountType discountType;// PERCENTAGE hoặc FIXED_AMOUNT
    private BigDecimal discountValue; // Giá trị giảm (10% hoặc 20.000)
    private BigDecimal maxDiscountAmount; // Giảm tối đa (nếu là %)
    private BigDecimal minOrderAmount;    // Đơn tối thiểu
    private Integer usageLimit;       // Tổng số lượng
    private Integer usedCount;        // Đã dùng
    private LocalDateTime startDate;  // Ngày bắt đầu
    private LocalDateTime endDate;    // Ngày kết thúc
    private Integer limitPerUser;
    private Boolean isActive;
}