package com.bootcamp.backend.dto.response;

import com.bootcamp.backend.entity.DiscountType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PromotionResponse {

    private Integer id;
    private String name;
    private DiscountType discountType;
    private BigDecimal discountValue;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Boolean active;
    private Boolean isFlashSale;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}