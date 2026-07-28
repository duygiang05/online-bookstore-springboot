package com.bootcamp.backend.service;

import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.SecurityUtil;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService (UserRepository repository) {
        this.repository = repository;
    }

    public User getMyInfo() {
        String username = SecurityUtil.getCurrentUsername();
        return repository.findByUsername(username)
                .orElseThrow(()->new RuntimeException("User not found"));
    }
}
