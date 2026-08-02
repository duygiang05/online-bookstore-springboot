package com.bootcamp.backend.dto.response;

import com.bootcamp.backend.exception.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

    private ErrorCode status;

    private T result;

    public static <T> ApiResponse<T> success(T result) {
        return new ApiResponse<>(ErrorCode.SUCCESS,result);
    }

    public static ApiResponse<Void> success() {
        return new ApiResponse<>(ErrorCode.SUCCESS,null);

    }

}