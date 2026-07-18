package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.LoginRequest;
import com.bootcamp.backend.dto.request.RegisterRequest;
import com.bootcamp.backend.dto.response.LoginResponse;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.service.AuthService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request){
        return service.login(request);
    }

    @PostMapping("/register")
    public RegisterResponse register(@RequestBody RegisterRequest request){
        return service.register(request);
    }
}
