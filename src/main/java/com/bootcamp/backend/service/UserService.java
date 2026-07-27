package com.bootcamp.backend.service;

import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService (UserRepository repository) {
        this.repository = repository;
    }

    public User getById(Integer id) {
        return repository.findById(id).orElseThrow(()->new RuntimeException("User not found"));
    }
}
