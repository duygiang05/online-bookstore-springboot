package com.bootcamp.backend.dto.request;

import com.bootcamp.backend.entity.CoverType;
import com.bootcamp.backend.entity.Language;
import com.bootcamp.backend.entity.Publisher;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;


@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class BookRequest {
    //--Book info basic--
    @NotBlank(message = "Title is required")
    @Size(max = 255)
    private String title;

    @NotNull
    private String description;

    @NotNull
    private String isbn;

    //--Book info more--
    @NotNull
    private Integer publishYear;

    @NotNull
    private Integer pageCount;

    @NotNull
    private String translator;

    @NotNull
    private Language language;

    @NotNull
    private CoverType coverType;

    private Integer weight;

    private String dimension;

    //--Stock--
    @NotNull(message = "OriginalPrice is required")
    @Positive(message = "OriginalPrice must be greater than 0")
    private BigDecimal originalPrice;

    @NotNull(message = "Stock is required")
    @PositiveOrZero(message = "Stock cannot be negative")
    private Integer stock;

    //-----------
    @NotNull(message = "Publisher is required")
    @Positive
    private Integer publisher_id;

    @NotNull(message = "Category is required")
    @Positive
    private Integer categoryId;

    @NotNull(message = "Author is required")
    @Positive
    private Integer authorId;

}
