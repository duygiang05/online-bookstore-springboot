package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.ResetPasswordRequest;
import com.bootcamp.backend.dto.request.SendOtpRequest;
import com.bootcamp.backend.dto.request.VerifyOtpRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.service.ForgotPasswordService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth/forgot-password")
@RequiredArgsConstructor
public class ForgotPasswordController {

    private final ForgotPasswordService forgotPasswordService;

    // 1. Gửi OTP đến Email
    @PostMapping("/send-otp")
    public ApiResponse<String> sendOtp(@RequestBody SendOtpRequest request) {
        forgotPasswordService.sendOtp(request);
        return ApiResponse.success("Mã OTP đã được gửi đến email của bạn!");
    }

    // 2. Xác thực mã OTP
    @PostMapping("/verify-otp")
    public ApiResponse<String> verifyOtp(@RequestBody VerifyOtpRequest request) {
        forgotPasswordService.verifyOtp(request);
        return ApiResponse.success("Xác thực mã OTP thành công!");
    }

    // 3. Đặt lại mật khẩu
    @PostMapping("/reset-password")
    public ApiResponse<String> resetPassword(@RequestBody ResetPasswordRequest request) {
        forgotPasswordService.resetPassword(request);
        return ApiResponse.success("Đặt lại mật khẩu thành công! Hãy đăng nhập lại.");
    }
}