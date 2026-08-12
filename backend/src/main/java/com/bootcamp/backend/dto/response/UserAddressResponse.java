package com.bootcamp.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserAddressResponse {
    private Integer id;
    private String receiverName;
    private String phone;
    private String streetAddress;
    private String city;
    private Integer provinceCode;
    private String ward;
    private Integer wardCode;
    private Boolean isDefault;
}