package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.OrderResponse;
import com.bootcamp.backend.dto.response.OrderSummaryResponse;
import com.bootcamp.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService service;

    // GET ALL MY ORDERS
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<OrderResponse>> getAllMyOrders() {
        return ApiResponse.success(service.getAllMyOrders());
    }

    // GET ORDER DETAIL
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderResponse> getOrderDetails(@PathVariable Integer id) {
        return ApiResponse.success(service.getOrderDetails(id));
    }

    //GET SUMMARY
    @GetMapping("/summary")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderSummaryResponse> getOrderSummary() {
        return ApiResponse.success(service.getOrderSummary());
    }

    // CHECKOUT
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderResponse> checkout(
            @Valid @RequestBody CheckoutRequest request) {

        return ApiResponse.success(service.checkout(request));
    }
}