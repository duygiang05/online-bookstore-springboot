package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.LoginRequest;
import com.bootcamp.backend.dto.request.RegisterRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.LoginResponse;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.security.SecurityUtil;
import com.bootcamp.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/auth")
public class AuthController {
    private final AuthService service;

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request){
        return ApiResponse.success(service.login(request));
    }

    @PostMapping("/register")
    public ApiResponse<RegisterResponse> register(@Valid @RequestBody RegisterRequest request){
        return ApiResponse.success(service.register(request));
    }

}
