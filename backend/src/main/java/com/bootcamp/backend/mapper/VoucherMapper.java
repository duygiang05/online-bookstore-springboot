package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.VoucherAdminRequest;
import com.bootcamp.backend.dto.response.VoucherResponse;
import com.bootcamp.backend.entity.Voucher;
import org.springframework.stereotype.Component;

@Component
public class VoucherMapper {

    public VoucherResponse toResponse(Voucher entity) {
        if (entity == null) {
            return null;
        }

        return VoucherResponse.builder()
                .id(entity.getId())
                .code(entity.getCode())
                .title(entity.getTitle())
                .description(entity.getDescription())
                .category(entity.getVoucherCategory())
                .discountType(entity.getDiscountType())
                .discountValue(entity.getDiscountValue())
                .maxDiscountAmount(entity.getMaxDiscountAmount())
                .minOrderAmount(entity.getMinOrderAmount())
                .usageLimit(entity.getUsageLimit())
                .usedCount(entity.getUsedCount())
                .limitPerUser(entity.getLimitPerUser())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .isActive(entity.getIsActive()) 
                .build();
    }

    public Voucher toEntity(VoucherAdminRequest request) {
        if (request == null) {
            return null;
        }

        return Voucher.builder()
                .code(request.getCode() != null ? request.getCode().trim().toUpperCase() : null)
                .title(request.getTitle())
                .description(request.getDescription())
                .voucherCategory(request.getCategory())
                .discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue())
                .maxDiscountAmount(request.getMaxDiscountAmount())
                .minOrderAmount(request.getMinOrderAmount())
                .usageLimit(request.getUsageLimit())
                .limitPerUser(request.getLimitPerUser())
                .usedCount(0)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();
    }

    public void updateEntityFromRequest(Voucher entity, VoucherAdminRequest request) {
        if (entity == null || request == null) {
            return;
        }

        entity.setTitle(request.getTitle());
        entity.setDescription(request.getDescription());
        entity.setVoucherCategory(request.getCategory());
        entity.setDiscountType(request.getDiscountType());
        entity.setDiscountValue(request.getDiscountValue());
        entity.setMaxDiscountAmount(request.getMaxDiscountAmount());
        entity.setMinOrderAmount(request.getMinOrderAmount());
        entity.setUsageLimit(request.getUsageLimit());
        entity.setLimitPerUser(request.getLimitPerUser());
        entity.setStartDate(request.getStartDate());
        entity.setEndDate(request.getEndDate());

        if (request.getIsActive() != null) {
            entity.setIsActive(request.getIsActive());
        }
    }
}