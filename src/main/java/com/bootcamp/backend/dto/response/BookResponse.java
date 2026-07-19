package com.bootcamp.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {
    private Integer id;

    private String title;

    private Double price;

    private Integer quantity;

    private String authorName;

    private String categoryName;

    private String imageUrl;


}
