package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.LoginRequest;
import com.bootcamp.backend.dto.request.RegisterRequest;
import com.bootcamp.backend.dto.response.LoginResponse;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository repository;

    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository repository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService){
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    //LOGIN
    public LoginResponse login(LoginRequest request){
        User user = repository.findByUsername(request.getUsername())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        boolean matched = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if(!matched){
            throw new AppException(ErrorCode.LOGIN_FAILED);
        }

        String token = jwtService.generateToken(user.getUsername());
        return new LoginResponse(token);
    }

    //REGISTER
    public RegisterResponse register(RegisterRequest request){

        String username = request.getUsername();
        if(repository.existsByUsername(username)) {
            throw new AppException(ErrorCode.USERNAME_ALREADY_EXISTS);
        }

        User user = new User();

        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setFullName(request.getFullName());

        repository.save(user);

        return new RegisterResponse("Register Success");
    }
}
