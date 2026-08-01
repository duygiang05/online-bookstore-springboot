package com.bootcamp.backend.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemResponse {

    private Integer id;

    private Integer bookId;

    private String bookTitle;

    private String imageUrl;

    private BigDecimal price;

    private Integer quantity;

    private BigDecimal  subTotal;

    private String authorName;

    private String categoryName;


}