package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.response.ProvinceResponse;
import com.bootcamp.backend.dto.response.WardResponse;
import com.bootcamp.backend.mapper.AddressLocationMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AddressLocationService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final AddressLocationMapper mapper;

    private static final String API_BASE = "https://provinces.open-api.vn/api/v2";

    // 1. Lấy danh sách 34 Tỉnh/Thành
    public List<ProvinceResponse> getAllProvinces() {
        ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                API_BASE + "/",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {}
        );
        return mapper.toProvinceResponseList(response.getBody());
    }

    // 2. Lấy Phường/Xã bằng tham số ?depth=2
    public List<WardResponse> getWardsByProvince(Integer provinceCode) {
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                API_BASE + "/p/" + provinceCode + "?depth=2",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {}
        );

        Map<String, Object> body = response.getBody();
        if (body != null && body.containsKey("wards")) {
            List<Map<String, Object>> wards = (List<Map<String, Object>>) body.get("wards");
            return mapper.toWardResponseList(wards);
        }
        return List.of();
    }
}