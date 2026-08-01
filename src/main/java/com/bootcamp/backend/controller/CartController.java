package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.CartItem;
import com.bootcamp.backend.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/cart")
public class CartController {
    private final CartService service;

    //GET ALL
    @GetMapping()
    public ApiResponse<List<CartItemResponse>> getAll(){
        return ApiResponse.success(service.getCart());
    }

    //CREATE
    @PostMapping
    public ApiResponse<CartItemResponse> create(@Valid @RequestBody CartItemRequest request) {
        return ApiResponse.success(service.addToCart(request));
    }

    //REMOVE
    @DeleteMapping("/delete")
    public ApiResponse<Void> remove(@Valid @RequestParam("id") Integer cartItemId) {
        service.remove(cartItemId);
        return ApiResponse.success();
    }

    //PATCH
    @PatchMapping("/items/{id}")
    public ApiResponse<CartItemResponse> updateQuantity(
            @Valid
            @PathVariable Integer id,
            @RequestParam Integer quantity) {

        return ApiResponse.success(service.updateQuantity(id, quantity));
    }
}
