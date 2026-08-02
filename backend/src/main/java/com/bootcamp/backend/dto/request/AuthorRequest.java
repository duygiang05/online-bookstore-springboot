package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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
    @Size(max = 1000)
    private String bio;

    @NotBlank(message = "name is required")
    @Size(max = 100)
    private String name;

}
