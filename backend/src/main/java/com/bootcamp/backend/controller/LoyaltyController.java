package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.LoyaltyResponse;
import com.bootcamp.backend.service.LoyaltyService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/loyalty")
@RequiredArgsConstructor
public class LoyaltyController {

    private final LoyaltyService loyaltyService;

    @GetMapping()
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<LoyaltyResponse> getMyLoyalty() {
        return ApiResponse.success(loyaltyService.getMyLoyaltyInfo());
    }
}