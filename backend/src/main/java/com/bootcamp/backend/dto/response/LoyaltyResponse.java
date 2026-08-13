package com.bootcamp.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class LoyaltyResponse {
    private String currentTier;
    private String nextTier;
    private BigDecimal currentSpent;
    private BigDecimal targetSpent;
    private BigDecimal neededSpent;
    private Integer progressPercent;
    private Integer gPoints;
    private String periodEndDate;
    private String statusNote;
}