package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.UpdateUserStatusRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.UserResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/admin/users")
public class AdminUserController {
    private final AdminService service;


    //GET ALL USER
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<UserResponse>> getAllUsers() {
        return ApiResponse.success(service.getAllUsers());
    }

    //GET USER DETAILS
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserResponse> getById(@Valid  @PathVariable Integer id) {

        return ApiResponse.success(service.getByUserId(id));
    }

    //LOCK USER
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserResponse> updateStatus(
            @Valid
            @PathVariable Integer id,
            @RequestBody UpdateUserStatusRequest request) {

        return ApiResponse.success(service.updateStatus(id, request));
    }


}
