package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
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
    private String comment;

    private Integer userId;

    private Integer bookId;

    @NotBlank
    private Integer rating;
}

