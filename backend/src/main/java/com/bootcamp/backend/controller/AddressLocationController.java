package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.ProvinceResponse;
import com.bootcamp.backend.dto.response.WardResponse;
import com.bootcamp.backend.service.AddressLocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/locations")
@RequiredArgsConstructor
public class AddressLocationController {

    private final AddressLocationService locationService;

    // API lấy Tỉnh/Thành
    @GetMapping("/provinces")
    public ApiResponse<List<ProvinceResponse>> getProvinces() {
        return ApiResponse.success(locationService.getAllProvinces());
    }

    // API lấy Phường/Xã trực tiếp từ Mã Tỉnh
    @GetMapping("/provinces/{code}/wards")
    public ApiResponse<List<WardResponse>> getWardsByProvince(@PathVariable Integer code) {
        return ApiResponse.success(locationService.getWardsByProvince(code));
    }
}