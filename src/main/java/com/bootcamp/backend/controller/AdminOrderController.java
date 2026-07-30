package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/admin/orders")
public class AdminOrderController {

    private final AdminService service;

    //GET ALL ORDERS
    @GetMapping
    public ApiResponse<List<Order>> getAllOrders() {
        return ApiResponse.success(service.getAllOrders());
    }

    //UPDATE STATUS ORDER

}
