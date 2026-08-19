package com.bootcamp.backend.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CheckoutVoucherResponse {
    private BigDecimal originalOrderAmount;
    private BigDecimal orderDiscount;
    private BigDecimal originalShippingFee;
    private BigDecimal shippingDiscount;
    private BigDecimal totalPayment;
    private List<VoucherAppliedDetail> appliedVouchers;

    @Getter
    @Builder
    public static class VoucherAppliedDetail {
        private String code;
        private String title;
        private String category;
        private BigDecimal discountAmount;
    }
}