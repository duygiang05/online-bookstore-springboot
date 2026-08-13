package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.UserAddressRequest;
import com.bootcamp.backend.dto.response.UserAddressResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.entity.UserAddress;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.UserAddressMapper;
import com.bootcamp.backend.repository.UserAddressRepository;
import com.bootcamp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserAddressService {

    private final UserAddressRepository addressRepository;
    private final UserAddressMapper addressMapper;
    private final CurrentUserService currentUserService;


    // 1. Lấy danh sách địa chỉ của User
    public List<UserAddressResponse> getUserAddresses() {
        User user = currentUserService.getCurrentUser();
        List<UserAddress> addresses = addressRepository.findByUserIdOrderByIdDesc(user.getId());
        return addressMapper.toResponseList(addresses);
    }

    // 2. Tạo địa chỉ mới
    @Transactional
    public UserAddressResponse createAddress(UserAddressRequest request) {
        User user = currentUserService.getCurrentUser();

        List<UserAddress> existingAddresses = addressRepository.findByUserIdOrderByIdDesc(user.getId());

        UserAddress address = addressMapper.toEntity(request);

        // Nếu là địa chỉ đầu tiên -> Tự động đặt làm mặc định
        if (existingAddresses.isEmpty()) {
            address.setDefault(true);
        } else if (address.isDefault()) {
            addressRepository.unsetDefaultForUser(user.getId());
        }

        address.setUser(user);
        UserAddress savedAddress = addressRepository.save(address);
        return addressMapper.toResponse(savedAddress);
    }

    // 3. Đặt làm địa chỉ mặc định
    @Transactional
    public void setDefaultAddress(Integer addressId) {
        User user = currentUserService.getCurrentUser();

        UserAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new AppException(ErrorCode.ADDRESS_NOT_FOUND));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED_ADDRESS_ACCESS);
        }

        addressRepository.unsetDefaultForUser(user.getId());
        address.setDefault(true);
        addressRepository.save(address);
    }

    // 4. Xóa địa chỉ
    @Transactional
    public void deleteAddress(Integer addressId) {
        User user = currentUserService.getCurrentUser();

        UserAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new AppException(ErrorCode.ADDRESS_NOT_FOUND));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED_ADDRESS_ACCESS);
        }

        boolean wasDefault = address.isDefault();
        addressRepository.delete(address);

        // Nếu vừa xóa địa chỉ mặc định -> Tự gán địa chỉ mới nhất làm mặc định
        if (wasDefault) {
            List<UserAddress> remaining = addressRepository.findByUserIdOrderByIdDesc(user.getId());
            if (!remaining.isEmpty()) {
                remaining.get(0).setDefault(true);
                addressRepository.save(remaining.get(0));
            }
        }
    }
}