package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.ProvinceResponse;
import com.bootcamp.backend.dto.response.WardResponse;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class AddressLocationMapper {

    // 1. Map Tỉnh / Thành phố
    public ProvinceResponse toProvinceResponse(Map<String, Object> map) {
        if (map == null) return null;

        return ProvinceResponse.builder()
                .code(map.get("code") != null ? ((Number) map.get("code")).intValue() : null)
                .name((String) map.get("name"))
                .build();
    }

    public List<ProvinceResponse> toProvinceResponseList(List<Map<String, Object>> mapList) {
        if (mapList == null) return List.of();
        return mapList.stream()
                .map(this::toProvinceResponse)
                .collect(Collectors.toList());
    }

    // 2. Map Phường / Xã trực tiếp theo Tỉnh
    public WardResponse toWardResponse(Map<String, Object> map) {
        if (map == null) return null;

        return WardResponse.builder()
                .code(map.get("code") != null ? ((Number) map.get("code")).intValue() : null)
                .name((String) map.get("name"))
                .build();
    }

    public List<WardResponse> toWardResponseList(List<Map<String, Object>> mapList) {
        if (mapList == null) return List.of();
        return mapList.stream()
                .map(this::toWardResponse)
                .collect(Collectors.toList());
    }
}