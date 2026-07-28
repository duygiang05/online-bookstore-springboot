package com.bootcamp.backend.controller;

import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.service.UserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/myprofile")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    // GET MY INFO
    @GetMapping()
    public User getMyProfile(){
        return service.getMyInfo();
    }
}
