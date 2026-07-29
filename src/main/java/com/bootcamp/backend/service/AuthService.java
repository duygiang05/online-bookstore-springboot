package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.LoginRequest;
import com.bootcamp.backend.dto.request.RegisterRequest;
import com.bootcamp.backend.dto.response.LoginResponse;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.entity.User;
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
                .orElseThrow(() -> new RuntimeException("Username not found"));

        boolean matched = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if(!matched){
            throw new RuntimeException("Wrong password");
        }

        String token = jwtService.generateToken(user.getUsername());
        return new LoginResponse(token);
    }

    //REGISTER
    public RegisterResponse register(RegisterRequest request){

        String username = request.getUsername();
        if(repository.existsByUsername(username)) {
            throw new RuntimeException("User name da ton tai");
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
