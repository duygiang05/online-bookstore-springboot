package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CheckoutItemRequest {
    @NotNull
    @Positive
    private Integer cartItemId;

    @NotNull
    @Positive
    @Min(1)
    private Integer quantity;
}
