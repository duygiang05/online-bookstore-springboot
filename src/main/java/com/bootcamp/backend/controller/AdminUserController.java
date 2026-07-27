package com.bootcamp.backend.controller;

import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.service.AdminService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/admin/users")
public class AdminUserController {
    private final AdminService service;

    public AdminUserController(AdminService service) {
        this.service = service;
    }

    //GET ALL USER
    @GetMapping
    public List<User> getAll() {
        return service.getAllUsers();
    }
}
