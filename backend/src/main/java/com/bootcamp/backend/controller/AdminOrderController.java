package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.UpdateOrderStatusRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.OrderResponse;
import com.bootcamp.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService service;

    // GET ALL ORDERS
    @GetMapping
    public ApiResponse<List<OrderResponse>> getAllOrders() {

        return ApiResponse.success(service.getAll());

    }

    // UPDATE ORDER STATUS
    @PatchMapping("/{id}/status")
    public ApiResponse<OrderResponse> updateStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        return ApiResponse.success(
                service.updateStatus(id, request.getStatus())
        );

    }

}