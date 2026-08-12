package com.bootcamp.backend.dto.request;

import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Getter
@Setter
public class ApplyPromotionRequest {
    private String applyType;
    private List<Integer> bookIds;
    private Integer categoryId;
}