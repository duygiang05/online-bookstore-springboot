package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.ResetPasswordRequest;
import com.bootcamp.backend.dto.request.SendOtpRequest;
import com.bootcamp.backend.dto.request.VerifyOtpRequest;
import com.bootcamp.backend.entity.PasswordResetOtp;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.repository.PasswordResetOtpRepository;
import com.bootcamp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ForgotPasswordService {

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    // 1. Tạo và gửi mã OTP qua Email
    public void sendOtp(SendOtpRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new AppException(ErrorCode.EMAIL_REQUIRED);
        }

        String email = request.getEmail().trim().toLowerCase();

        // Kiểm tra xem tài khoản có tồn tại không
        userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // Sinh mã OTP 6 chữ số ngẫu nhiên
        String otpCode = String.format("%06d", new SecureRandom().nextInt(1000000));

        // Lưu vào Database với thời hạn 5 phút
        PasswordResetOtp otpEntity = PasswordResetOtp.builder()
                .email(email)
                .otpCode(otpCode)
                .expiryTime(LocalDateTime.now().plusMinutes(5))
                .isUsed(false)
                .createdAt(LocalDateTime.now())
                .build();

        otpRepository.save(otpEntity);

        // Gửi email
        emailService.sendOtpEmail(email, otpCode);
    }

    // 2. Xác thực mã OTP
    public void verifyOtp(VerifyOtpRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new AppException(ErrorCode.EMAIL_REQUIRED);
        }
        if (request.getOtp() == null || request.getOtp().isBlank()) {
            throw new AppException(ErrorCode.OTP_REQUIRED);
        }

        String email = request.getEmail().trim().toLowerCase();
        String otp = request.getOtp().trim();

        PasswordResetOtp resetOtp = otpRepository
                .findTopByEmailAndOtpCodeAndIsUsedFalseOrderByCreatedAtDesc(email, otp)
                .orElseThrow(() -> new AppException(ErrorCode.OTP_INVALID));

        if (resetOtp.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new AppException(ErrorCode.OTP_EXPIRED);
        }
    }

    // 3. Đặt lại mật khẩu mới
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new AppException(ErrorCode.EMAIL_REQUIRED);
        }
        if (request.getOtp() == null || request.getOtp().isBlank()) {
            throw new AppException(ErrorCode.OTP_REQUIRED);
        }
        if (request.getNewPassword() == null || request.getNewPassword().trim().length() < 6) {
            throw new AppException(ErrorCode.PASSWORD_TOO_SHORT);
        }

        String email = request.getEmail().trim().toLowerCase();
        String otp = request.getOtp().trim();
        String newPassword = request.getNewPassword();

        PasswordResetOtp resetOtp = otpRepository
                .findTopByEmailAndOtpCodeAndIsUsedFalseOrderByCreatedAtDesc(email, otp)
                .orElseThrow(() -> new AppException(ErrorCode.OTP_INVALID));

        if (resetOtp.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new AppException(ErrorCode.OTP_EXPIRED);
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        // Mã hóa mật khẩu mới và lưu
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Đánh dấu mã OTP đã được sử dụng
        resetOtp.setUsed(true);
        otpRepository.save(resetOtp);
    }
}