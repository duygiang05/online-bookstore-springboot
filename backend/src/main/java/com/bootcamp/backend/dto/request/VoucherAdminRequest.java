package com.bootcamp.backend.dto.request;

import com.bootcamp.backend.entity.DiscountType;
import com.bootcamp.backend.entity.VoucherCategory;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VoucherAdminRequest {

    @NotBlank(message = "Mã voucher không được để trống")
    @Size(min = 3, max = 50, message = "Mã voucher từ 3 đến 50 ký tự")
    private String code;

    @NotBlank(message = "Tiêu đề voucher không được để trống")
    private String title;

    private String description;

    @NotNull(message = "Phân loại voucher không được để trống")
    private VoucherCategory category;

    @NotNull(message = "Loại giảm giá không được để trống")
    private DiscountType discountType;

    @NotNull(message = "Giá trị giảm giá không được để trống")
    @DecimalMin(value = "0.01", message = "Giá trị giảm phải lớn hơn 0")
    private BigDecimal discountValue;

    private BigDecimal maxDiscountAmount;

    private BigDecimal minOrderAmount;

    @Min(value = 1, message = "Hạn mức toàn sàn tối thiểu là 1")
    private Integer usageLimit;

    @Min(value = 1, message = "Hạn mức mỗi người dùng tối thiểu là 1")
    private Integer limitPerUser;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private Boolean isActive = true;
}