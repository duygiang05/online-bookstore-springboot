package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RequiredArgsConstructor
@RestController
@RequestMapping("/myprofile")
public class UserController {
    private final UserService service;

    // GET MY INFO
    @GetMapping()
    public ApiResponse<User> getMyProfile(){
        return ApiResponse.success(service.getMyInfo());
    }
}
