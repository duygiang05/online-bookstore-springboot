package com.bootcamp.backend.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Objects;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // ================= Business Exception =================

    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiErrorResponse> handleAppException(AppException ex) {

        ErrorCode errorCode = ex.getErrorCode();

        ApiErrorResponse response = new ApiErrorResponse(
                errorCode.getCode(),
                errorCode.getStatus().value(),
                errorCode.getMessage()
        );

        return ResponseEntity
                .status(errorCode.getStatus())
                .body(response);
    }

    // ================= Validation Exception =================

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidation(
            MethodArgumentNotValidException ex) {

        String message = Objects.requireNonNull(
                ex.getBindingResult().getFieldError()
        ).getDefaultMessage();

        ApiErrorResponse response = new ApiErrorResponse(
                4000,
                400,
                message
        );

        return ResponseEntity
                .badRequest()
                .body(response);
    }

    // ================= Unexpected Exception =================

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleException(Exception ex) {

        ApiErrorResponse response = new ApiErrorResponse(
                9999,
                500,
                ex.getMessage()
        );

        return ResponseEntity
                .internalServerError()
                .body(response);
    }
}