package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.PromotionRequest;
import com.bootcamp.backend.dto.response.PromotionResponse;
import com.bootcamp.backend.entity.Promotion;
import org.springframework.stereotype.Component;

@Component
public class PromotionMapper {

    public Promotion toEntity(PromotionRequest request) {
        if (request == null) return null;

        return Promotion.builder()
                .name(request.getName())
                .discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .active(request.getActive() != null ? request.getActive() : true)
                .isFlashSale(request.getIsFlashSale() != null ? request.getIsFlashSale() : false)
                .build();
    }

    public PromotionResponse toResponse(Promotion promotion) {
        if (promotion == null) return null;

        return PromotionResponse.builder()
                .id(promotion.getId())
                .name(promotion.getName())
                .discountType(promotion.getDiscountType())
                .discountValue(promotion.getDiscountValue())
                .startDate(promotion.getStartDate())
                .endDate(promotion.getEndDate())
                .active(promotion.getActive())
                .isFlashSale(promotion.getIsFlashSale())
                .createdAt(promotion.getCreatedAt())
                .updatedAt(promotion.getUpdatedAt())
                .build();
    }

    public void updateEntityFromRequest(PromotionRequest request, Promotion promotion) {
        if (request == null || promotion == null) return;

        if (request.getName() != null) promotion.setName(request.getName());
        if (request.getDiscountType() != null) promotion.setDiscountType(request.getDiscountType());
        if (request.getDiscountValue() != null) promotion.setDiscountValue(request.getDiscountValue());
        if (request.getStartDate() != null) promotion.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) promotion.setEndDate(request.getEndDate());
        if (request.getActive() != null) promotion.setActive(request.getActive());
        if (request.getIsFlashSale() != null) promotion.setIsFlashSale(request.getIsFlashSale());
    }
}