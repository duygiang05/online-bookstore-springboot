package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.UserAddressRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.UserAddressResponse;
import com.bootcamp.backend.service.UserAddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/user/addresses")
@RequiredArgsConstructor
public class UserAddressController {

    private final UserAddressService addressService;

    // Lấy danh sách địa chỉ
    @GetMapping
    public ApiResponse<List<UserAddressResponse>> getMyAddresses() {
        return ApiResponse.success(addressService.getUserAddresses());
    }

    // Thêm địa chỉ mới
    @PostMapping
    public ApiResponse<UserAddressResponse> createAddress(@RequestBody UserAddressRequest request) {
        return ApiResponse.success(addressService.createAddress(request));
    }

    // Đặt địa chỉ làm mặc định
    @PatchMapping("/{addressId}/set-default")
    public ApiResponse<Void> setDefault(@PathVariable Integer addressId) {
        addressService.setDefaultAddress(addressId);
        return ApiResponse.success(null);
    }

    // Xóa địa chỉ
    @DeleteMapping("/{addressId}")
    public ApiResponse<Void> deleteAddress(@PathVariable Integer addressId) {
        addressService.deleteAddress(addressId);
        return ApiResponse.success(null);
    }
}