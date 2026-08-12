package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.ApplyPromotionRequest;
import com.bootcamp.backend.dto.request.PromotionRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.PromotionResponse;
import com.bootcamp.backend.service.PromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService service;

    // GET ALL PROMOTIONS
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PromotionResponse>> getAllPromotions() {
        return ApiResponse.success(service.getAllPromotions());
    }

    // GET ALL ACTIVE PROMOTIONS
    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PromotionResponse>> getAllActivePromotions() {
        return ApiResponse.success(service.getAllActivePromotions());
    }

    // GET PROMOTION DETAILS
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PromotionResponse> getById(@Valid @PathVariable Integer id) {
        return ApiResponse.success(service.getPromotionById(id));
    }

    // CREATE PROMOTION
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PromotionResponse> createPromotion(@Valid @RequestBody PromotionRequest request) {
        return ApiResponse.success(service.createPromotion(request));
    }

    // UPDATE PROMOTION
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PromotionResponse> updatePromotion(
            @Valid @PathVariable Integer id,
            @Valid @RequestBody PromotionRequest request) {
        return ApiResponse.success(service.updatePromotion(id, request));
    }

    // TOGGLE PROMOTION STATUS
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PromotionResponse> toggleStatus(@Valid @PathVariable Integer id) {
        return ApiResponse.success(service.toggleActiveStatus(id));
    }

    // DELETE PROMOTION
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> deletePromotion(@Valid @PathVariable Integer id) {
        service.deletePromotion(id);
        return ApiResponse.success("Xóa chương trình khuyến mãi thành công!");
    }

    // GÁN KHUYẾN MÃI CHO SÁCH HOẶC THỂ LOẠI
    @PostMapping("/{id}/apply")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> applyPromotion(
            @PathVariable Integer id,
            @RequestBody ApplyPromotionRequest request) {
        service.applyPromotionToTargets(id, request);
        return ApiResponse.success("Áp dụng chương trình khuyến mãi thành công!");
    }
}