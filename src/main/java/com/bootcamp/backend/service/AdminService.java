package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.UpdateUserStatusRequest;
import com.bootcamp.backend.dto.response.UserResponse;
import com.bootcamp.backend.entity.Order;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.UserMapper;
import com.bootcamp.backend.repository.OrderRepository;
import com.bootcamp.backend.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
public class AdminService {
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final UserMapper userMapper;


    //GET ALL USERS
    public List<UserResponse> getAllUsers(){
        return userRepository.findAll().stream().map(userMapper::toResponse).toList();
    }

    //GET USER BY ID
    public UserResponse getByUserId(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        return userMapper.toResponse(user);
    }

    //GET ALL ORDERS
    public List<Order> getAllOrders(){
        return orderRepository.findAll();
    }

    @Transactional
    public UserResponse updateStatus(Integer id, UpdateUserStatusRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        user.setEnabled(request.getEnabled());

        userRepository.save(user);

        return userMapper.toResponse(user);
    }
}
