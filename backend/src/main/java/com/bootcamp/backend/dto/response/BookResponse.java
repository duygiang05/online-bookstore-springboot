package com.bootcamp.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {
    private Integer id;

    private String title;

    private BigDecimal price;

    private Integer quantity;

    private Integer authorId;

    private String authorName;

    private Integer categoryId;

    private String categoryName;

    private String imageUrl;

    private String description;

}
