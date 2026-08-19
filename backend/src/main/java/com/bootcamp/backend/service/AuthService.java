package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.LoginRequest;
import com.bootcamp.backend.dto.request.RegisterRequest;
import com.bootcamp.backend.dto.response.LoginResponse;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.entity.NotificationType;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    // LOGIN
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new AppException(ErrorCode.LOGIN_FAILED));

        boolean matched = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if (!matched) {
            throw new AppException(ErrorCode.LOGIN_FAILED);
        }
        if (!user.getEnabled()) {
            throw new AppException(ErrorCode.USER_DISABLED);
        }

        String token = jwtService.generateToken(user.getUsername());
        return new LoginResponse(token);
    }

    // REGISTER
    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String username = request.getUsername();
        if (userRepository.existsByUsername(username)) {
            throw new AppException(ErrorCode.USERNAME_ALREADY_EXISTS);
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setFullName(request.getFullName());

        User savedUser = userRepository.save(user);

        notificationService.sendNotification(
                savedUser.getId(),
                "Chào mừng bạn đến với BookStore! 📚",
                "Cảm ơn bạn đã đăng ký tài khoản. Chúc bạn có những trải nghiệm mua sắm sách tuyệt vời cùng nhiều ưu đãi hấp dẫn!",
                NotificationType.SYSTEM,
                null
        );

        return new RegisterResponse("Register Success");
    }
}