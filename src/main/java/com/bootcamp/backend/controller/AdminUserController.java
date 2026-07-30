package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/admin/users")
public class AdminUserController {
    private final AdminService service;


    //GET ALL USER
    @GetMapping
    public ApiResponse<List<User>> getAll() {
        return ApiResponse.success(service.getAllUsers());
    }
}
