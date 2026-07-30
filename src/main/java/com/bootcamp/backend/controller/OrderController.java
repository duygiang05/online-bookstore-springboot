package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.OrderItem;
import com.bootcamp.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/myorders")
public class OrderController {
    private final OrderService service;


    //GET ALL ITEMS FOR A ORDER
    @GetMapping("/details")
    public ApiResponse<List<OrderItem>> getOrderDetails(@RequestParam("id") Integer orderId) {
        return  ApiResponse.success(service.getOrderDetails(orderId));
    }

    //GET ALL MY ORDERS BY USER ID
    @GetMapping()
    public ApiResponse<List<Order>> getAllMyOrders(){
        return ApiResponse.success(service.getAllMyOrders());
    }

    //CHECK OUT ORDER
    @PostMapping("/checkout")
    public ApiResponse<Order> checkout(@RequestBody CheckoutRequest request) {
        return ApiResponse.success(service.checkout(request));
    }
}
