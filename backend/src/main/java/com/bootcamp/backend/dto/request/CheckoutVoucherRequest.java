package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class CheckoutVoucherRequest {

    @NotNull
    private BigDecimal orderAmount;

    private BigDecimal shippingFee = BigDecimal.ZERO;

    private List<String> voucherCodes;
}