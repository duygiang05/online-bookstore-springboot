package com.bootcamp.backend.controller;

import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.OrderItem;
import com.bootcamp.backend.service.OrderService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
    public List<OrderItem> getByOrderId(@PathVariable Integer id ) {
        return  service.getByOrderId(id);
    }

    //GET ORDER BY USER ID
    @GetMapping("/user/{userId}")
    public List<Order> getByUserId(@PathVariable Integer userId){
        return service.getAllByUserId(userId);
    }
}
