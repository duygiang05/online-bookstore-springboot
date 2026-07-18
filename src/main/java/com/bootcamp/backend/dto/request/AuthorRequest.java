package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Setter
@NoArgsConstructor
public class AuthorRequest {

    @NotBlank(message = "bio is required")
    private String bio;

    @NotBlank(message = "name is required")
    private String name;

}
