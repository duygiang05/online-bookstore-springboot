package com.bootcamp.backend.dto.request;

import jakarta.persistence.criteria.CriteriaBuilder;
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
public class CartItemRequest {
    @NotNull
    @Positive
    private Integer bookId;

    @NotNull
    @Positive
    private Integer cartId;

    @NotNull
    @Positive
    private Integer quantity;
}
