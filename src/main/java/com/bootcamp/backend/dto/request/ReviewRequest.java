package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ReviewRequest {
    @NotBlank
    @Size(max = 1000)
    private String comment;

    @NotNull
    private Integer userId;

    @NotNull
    @Positive
    private Integer bookId;

    @Min(1) @Max(5)
    @NotNull
    private Integer rating;
}

