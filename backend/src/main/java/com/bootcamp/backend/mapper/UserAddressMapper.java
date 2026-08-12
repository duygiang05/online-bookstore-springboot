package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.UserAddressRequest;
import com.bootcamp.backend.dto.response.UserAddressResponse;
import com.bootcamp.backend.entity.UserAddress;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class UserAddressMapper {

    // 1. Map từ Entity sang Response DTO (để trả về cho Frontend)
    public UserAddressResponse toResponse(UserAddress entity) {
        if (entity == null) return null;

        return UserAddressResponse.builder()
                .id(entity.getId())
                .receiverName(entity.getReceiverName())
                .phone(entity.getPhone())
                .streetAddress(entity.getStreetAddress())
                .city(entity.getCity())
                .provinceCode(entity.getProvinceCode())
                .ward(entity.getWard())
                .wardCode(entity.getWardCode())
                .isDefault(entity.isDefault())
                .build();
    }

    public List<UserAddressResponse> toResponseList(List<UserAddress> entityList) {
        if (entityList == null) return List.of();
        return entityList.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // 2. Map từ Request DTO sang Entity (để lưu vào Database)
    public UserAddress toEntity(UserAddressRequest request) {
        if (request == null) return null;

        return UserAddress.builder()
                .receiverName(request.getReceiverName())
                .phone(request.getPhone())
                .streetAddress(request.getStreetAddress())
                .city(request.getCity())
                .provinceCode(request.getProvinceCode())
                .ward(request.getWard())
                .wardCode(request.getWardCode())
                .isDefault(request.getIsDefault() != null && request.getIsDefault())
                .build();
    }
}