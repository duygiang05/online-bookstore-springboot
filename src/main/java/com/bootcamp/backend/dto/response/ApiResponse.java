package com.bootcamp.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

    private int code;

    private String message;

    private T result;

    public static <T> ApiResponse<T> success(T result) {
        return new ApiResponse<>(
                1000,
                "Success",
                result
        );
    }

    public static ApiResponse<Void> success() {
        return new ApiResponse<>(
                1000,
                "Success",
                null
        );
    }

}