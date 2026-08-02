package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.ChangePasswordRequest;
import com.bootcamp.backend.dto.request.UpdateProfileRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.UserResponse;
import com.bootcamp.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/myprofile")
public class UserController {
    private final UserService service;

    // GET MY INFO
    @GetMapping()
    public ApiResponse<UserResponse> getMyProfile(){
        return ApiResponse.success(service.getMyInfo());
    }

    //UPDATE PROFILE
    @PutMapping("/update")
    public ApiResponse<UserResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.success(service.updateProfile(request));
    }

    //CHANGE PASSWORD
    @PutMapping("/change-password")
    public ApiResponse<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request) {

        service.changePassword(request);

        return ApiResponse.success();
    }
}
