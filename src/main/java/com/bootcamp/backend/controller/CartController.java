package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.CartItem;
import com.bootcamp.backend.service.CartService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cart")
public class CartController {
    private final CartService service;

    public CartController(CartService service) {
        this.service = service;
    }
    //GET ALL
    @GetMapping("/{id}")
    public List<CartItemResponse> getAll(@PathVariable Integer id){
        return service.getByCartId(id);
    }

    //CREATE
    @PostMapping
    public CartItemResponse create(@RequestBody CartItemRequest request) {
        return service.create(request);
    }

    //REMOVE
    @DeleteMapping("/{id}")
    public void remove(@PathVariable Integer id) {
        service.remove(id);
    }
}
