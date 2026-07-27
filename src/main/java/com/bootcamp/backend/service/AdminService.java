package com.bootcamp.backend.service;

import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.repository.OrderRepository;
import com.bootcamp.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public AdminService(UserRepository userRepository, OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    //GET ALL USERS
    public List<User> getAllUsers(){
        return userRepository.findAll();
    }

    //GET ALL ORDERS
    public List<Order> getAllOrders(){
        return orderRepository.findAll();
    }
}
