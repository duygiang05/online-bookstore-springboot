package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.OrderItem;
import com.bootcamp.backend.service.OrderService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    //GET ALL ITEMS
    @GetMapping("/{id}/items")
    public List<OrderItem> getOrderDetails(@PathVariable Integer id ) {
        return  service.getOrderDetails(id);
    }

    //GET ORDER BY USER ID
    @GetMapping("/user/{userId}")
    public List<Order> getAllMyOrders(@PathVariable Integer userId){
        return service.getAllMyOrders(userId);
    }

    //CHECK OUT ORDER
    @PostMapping("/checkout/{userId}")
    public Order checkout(@RequestBody CheckoutRequest request, @PathVariable Integer userId) {
        return service.checkout(request,userId);
    }
}
