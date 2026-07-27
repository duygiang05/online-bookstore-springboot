package com.bootcamp.backend.controller;

import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.service.AdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/orders")
public class AdminOrderController {

    private final AdminService service;
    public AdminOrderController(AdminService service) {
        this.service = service;
    }

    //GET ALL ORDERS
    @GetMapping
    public List<Order> getAllOrders() {
        return service.getAllOrders();
    }

    //UPDATE STATUS ORDER
    @PutMapping("/{id}")
    public void updateStatus(@PathVariable Integer id) {

    }
}
