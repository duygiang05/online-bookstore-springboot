package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.OrderItem;
import com.bootcamp.backend.service.OrderService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/myorders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    //GET ALL ITEMS FOR A ORDER
    @GetMapping("/details")
    public List<OrderItem> getOrderDetails(@RequestParam("id") Integer orderId) {
        return  service.getOrderDetails(orderId);
    }

    //GET ALL MY ORDERS BY USER ID
    @GetMapping()
    public List<Order> getAllMyOrders(){
        return service.getAllMyOrders();
    }

    //CHECK OUT ORDER
    @PostMapping("/checkout")
    public Order checkout(@RequestBody CheckoutRequest request) {
        return service.checkout(request);
    }
}
