package com.bootcamp.backend.service;

import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.OrderItem;
import com.bootcamp.backend.repository.OrderItemRepository;
import com.bootcamp.backend.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {
    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;

    public OrderService(OrderItemRepository orderItemRepository, OrderRepository orderRepository) {
        this.orderItemRepository = orderItemRepository;
        this.orderRepository = orderRepository;
    }

    //GET ALL BY ORDER ID
    public List<OrderItem> getByOrderId(Integer id) {
        return orderItemRepository.findByOrderId(id);
    }

    //GET ALL ORDER BY USER ID
    public List<Order> getAllByUserId(Integer id) {
        return orderRepository.findByUserId(id);
    }
}
