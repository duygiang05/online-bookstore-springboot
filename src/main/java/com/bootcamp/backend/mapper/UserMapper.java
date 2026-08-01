package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.UserResponse;
import com.bootcamp.backend.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public UserResponse toResponse(User user) {
        UserResponse response = new UserResponse();

        user.setId(user.getId());
        user.setEmail(user.getEmail());
        user.setPhone(user.getPhone());
        user.setFullName(user.getFullName());
        user.setUsername(user.getUsername());
        user.setEnable(user.getEnable());

        return response;
    }

}
