package com.bootcamp.backend.dto.response;

import com.bootcamp.backend.entity.BookStatus;
import com.bootcamp.backend.entity.CoverType;
import com.bootcamp.backend.entity.Language;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {

    private Integer id;

    private String title;

    private String description;

    private String isbn;

    private String imageUrl;

    // ===== Price =====

    private BigDecimal originalPrice;

    private BigDecimal currentPrice;

    private Integer discountPercent;

    private Integer promotionId;

    private String promotionName;

    private Boolean isFlashSale;

    private LocalDateTime promotionEndDate;

    // ===== Stock =====

    private Integer stock;

    private Integer sold;

    // ===== Book Info Detail=====

    private Integer publishYear;

    private Integer pageCount;

    private String translator;

    private Language language;

    private CoverType coverType;

    private Integer weight;

    private String dimension;

    private Boolean bestSeller;

    private BookStatus status;

    // ===== Author =====

    private Integer authorId;

    private String authorName;

    // ===== Category =====

    private Integer categoryId;

    private String categoryName;

    // ===== Publisher =====

    private Integer publisherId;

    private String publisherName;

}