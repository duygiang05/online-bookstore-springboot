package com.bootcamp.backend.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserAddressRequest {
    private String receiverName;
    private String phone;
    private String streetAddress;
    private String city;
    private Integer provinceCode;
    private String ward;
    private Integer wardCode;
    private Boolean isDefault;
}