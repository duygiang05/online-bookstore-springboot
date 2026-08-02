package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.ChangePasswordRequest;
import com.bootcamp.backend.dto.request.UpdateProfileRequest;
import com.bootcamp.backend.dto.response.UserResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.UserMapper;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.SecurityUtil;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class UserService {

    private final CurrentUserService currentUserService;
    private final UserMapper mapper;
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    //GET MY INFO
    public UserResponse getMyInfo() {
        return mapper.toResponse(currentUserService.getCurrentUser());
    }

    //UPDATE MY INFO (PHONE, EMAIL, FULLNAME)
    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {

        User user = currentUserService.getCurrentUser();

        User existed = repository.findByEmail(request.getEmail()).orElse(null);

        if (existed != null && !existed.getId().equals(user.getId())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());

        repository.save(user);

        return mapper.toResponse(user);
    }

    //CHANGE PASSWORD
    @Transactional
    public void changePassword(ChangePasswordRequest request) {

        User user = currentUserService.getCurrentUser();

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new AppException(ErrorCode.LOGIN_FAILED);
        }

        if (request.getOldPassword().equals(request.getNewPassword())) {
            throw new AppException(ErrorCode.INVALID_PASSWORD);
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));

        repository.save(user);
    }
}
