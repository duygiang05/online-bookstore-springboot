package com.bootcamp.backend.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WardResponse {
    private Integer code;
    private String name;
}