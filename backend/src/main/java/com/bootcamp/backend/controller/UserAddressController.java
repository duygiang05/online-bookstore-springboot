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
    public ApiResponse<List<UserAddressResponse>> getMyAddresses(@RequestHeader(value = "userId", required = false, defaultValue = "1") Integer userId) {
        return ApiResponse.success(addressService.getUserAddresses(userId));
    }

    // Thêm địa chỉ mới
    @PostMapping
    public ApiResponse<UserAddressResponse> createAddress(@RequestBody UserAddressRequest request,
                                                          @RequestHeader(value = "userId", required = false, defaultValue = "1") Integer userId) {
        return ApiResponse.success(addressService.createAddress(userId, request));
    }

    // Đặt địa chỉ làm mặc định
    @PatchMapping("/{id}/set-default")
    public ApiResponse<Void> setDefault(@PathVariable Integer id,
                                        @RequestHeader(value = "userId", required = false, defaultValue = "1") Integer userId) {
        addressService.setDefaultAddress(userId, id);
        return ApiResponse.success(null);
    }

    // Xóa địa chỉ
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteAddress(@PathVariable Integer id,
                                           @RequestHeader(value = "userId", required = false, defaultValue = "1") Integer userId) {
        addressService.deleteAddress(userId, id);
        return ApiResponse.success(null);
    }
}