package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.UserResponse;
import com.bootcamp.backend.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public UserResponse toResponse(User user) {
        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setFullName(user.getFullName());
        response.setUsername(user.getUsername());
        response.setEnabled(user.getEnabled());
        response.setRole(user.getRole());

        return response;
    }

}
