package com.bootcamp.backend.controller;

import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.service.UserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/user")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    // GET MY INFO
    @GetMapping("/{id}")
    public User getAll(@PathVariable Integer id){
        return service.getById(id);
    }
}
