package com.bootcamp.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {

    @NotBlank
    @Size(min = 3,max = 50)
    @Pattern(regexp = "^[a-zA-Z0-9_]+$")
    private String username;

    @NotBlank
    @Size(min = 6,max = 100)
    private String password;

    @NotBlank
    @Size(max = 100)
    private String fullName;


    @Pattern(regexp = "^0\\d{9}$", message = "Phone number is invalid")
    private String phone;

    @Email
    @NotBlank
    private String email;

}
