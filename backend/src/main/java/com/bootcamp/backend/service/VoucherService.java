package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CheckoutVoucherRequest;
import com.bootcamp.backend.dto.request.VoucherAdminRequest;
import com.bootcamp.backend.dto.response.CheckoutVoucherResponse;
import com.bootcamp.backend.dto.response.VoucherResponse;
import com.bootcamp.backend.entity.DiscountType;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.entity.Voucher;
import com.bootcamp.backend.entity.VoucherCategory;
import com.bootcamp.backend.entity.VoucherUsage;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.VoucherMapper;
import com.bootcamp.backend.repository.VoucherRepository;
import com.bootcamp.backend.repository.VoucherUsageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VoucherService {

    private final VoucherRepository voucherRepository;
    private final VoucherUsageRepository voucherUsageRepository;
    private final VoucherMapper voucherMapper;
    private final CurrentUserService currentUserService;

    // 1. Lấy danh sách voucher khả dụng
    @Transactional(readOnly = true)
    public List<VoucherResponse> getAllVouchers() {
        return voucherRepository.findAllByIsActiveTrue()
                .stream()
                .map(voucherMapper::toResponse)
                .collect(Collectors.toList());
    }

    // 2. Xem chi tiết 1 voucher theo ID
    @Transactional(readOnly = true)
    public VoucherResponse getVoucherDetail(Integer voucherId) {
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND));
        return voucherMapper.toResponse(voucher);
    }

    // 3. Tính toán giảm giá xem trước tại Checkout (Hỗ trợ áp nhiều voucher: Đơn hàng + Ship)
    @Transactional(readOnly = true)
    public CheckoutVoucherResponse applyCheckoutVouchers(CheckoutVoucherRequest request) {
        User currentUser = currentUserService.getCurrentUser();

        BigDecimal orderDiscount = BigDecimal.ZERO;
        BigDecimal shippingDiscount = BigDecimal.ZERO;
        List<CheckoutVoucherResponse.VoucherAppliedDetail> appliedList = new ArrayList<>();

        if (request.getVoucherCodes() != null && !request.getVoucherCodes().isEmpty()) {
            for (String code : request.getVoucherCodes()) {
                Voucher voucher = voucherRepository.findByCodeAndIsActiveTrue(code)
                        .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND));

                // Validate điều kiện tổng quát & giới hạn của user hiện tại
                validateEligibility(voucher, request.getOrderAmount());

                BigDecimal discount;
                if (voucher.getVoucherCategory() == VoucherCategory.SHIPPING_DISCOUNT) {
                    discount = calculateDiscount(voucher, request.getShippingFee());
                    shippingDiscount = shippingDiscount.add(discount);
                } else {
                    discount = calculateDiscount(voucher, request.getOrderAmount());
                    orderDiscount = orderDiscount.add(discount);
                }

                appliedList.add(CheckoutVoucherResponse.VoucherAppliedDetail.builder()
                        .code(voucher.getCode())
                        .title(voucher.getTitle())
                        .category(voucher.getVoucherCategory().name())
                        .discountAmount(discount)
                        .build());
            }
        }

        BigDecimal finalOrder = request.getOrderAmount().subtract(orderDiscount).max(BigDecimal.ZERO);
        BigDecimal shippingFee = request.getShippingFee() != null ? request.getShippingFee() : BigDecimal.ZERO;
        BigDecimal finalShip = shippingFee.subtract(shippingDiscount).max(BigDecimal.ZERO);

        return CheckoutVoucherResponse.builder()
                .originalOrderAmount(request.getOrderAmount())
                .orderDiscount(orderDiscount)
                .originalShippingFee(shippingFee)
                .shippingDiscount(shippingDiscount)
                .totalPayment(finalOrder.add(finalShip))
                .appliedVouchers(appliedList)
                .build();
    }

    // 4. Trừ lượt dùng và ghi nhận lịch sử khi tạo đơn hàng thành công (Gọi từ OrderService)
    @Transactional
    public void recordVoucherUsage(String code, Integer orderId, BigDecimal discountApplied) {
        User currentUser = currentUserService.getCurrentUser();

        Voucher voucher = voucherRepository.findByCodeAndIsActiveTrue(code)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND));

        // Atomic update trừ lượt dùng toàn sàn
        int updatedRows = voucherRepository.increaseUsedCount(code);
        if (updatedRows == 0) {
            throw new AppException(ErrorCode.VOUCHER_OUT_OF_STOCK);
        }

        // Lưu lịch sử sử dụng của user
        VoucherUsage usage = VoucherUsage.builder()
                .voucherId(voucher.getId())
                .userId(currentUser.getId())
                .orderId(orderId)
                .discountAmount(discountApplied)
                .usedAt(LocalDateTime.now())
                .build();

        voucherUsageRepository.save(usage);
    }

    // ================= ADMIN  =================

    // 1. Admin lấy tất cả voucher
    @Transactional(readOnly = true)
    public List<VoucherResponse> getAllVouchersForAdmin() {
        return voucherRepository.findAll()
                .stream()
                .map(voucherMapper::toResponse)
                .collect(Collectors.toList());
    }

    // 2. Admin tạo voucher mới 
    @Transactional
    public VoucherResponse createVoucher(VoucherAdminRequest request) {
        String code = request.getCode().trim().toUpperCase();
        if (voucherRepository.findByCodeAndIsActiveTrue(code).isPresent()) {
            throw new AppException(ErrorCode.VOUCHER_CODE_EXISTS);
        }

        validateVoucherConfig(request);

        Voucher voucher = voucherMapper.toEntity(request);
        Voucher saved = voucherRepository.save(voucher);
        return voucherMapper.toResponse(saved);
    }

    // 3. Admin cập nhật voucher
    @Transactional
    public VoucherResponse updateVoucher(Integer id, VoucherAdminRequest request) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND));

        validateVoucherConfig(request);

        voucherMapper.updateEntityFromRequest(voucher, request);
        Voucher updated = voucherRepository.save(voucher);
        return voucherMapper.toResponse(updated);
    }

    // 4. Admin bật / tắt trạng thái kích hoạt
    @Transactional
    public void toggleVoucherStatus(Integer id) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND));
        voucher.setIsActive(!Boolean.TRUE.equals(voucher.getIsActive()));
        voucherRepository.save(voucher);
    }

    // 5. Admin xóa voucher
    @Transactional
    public void deleteVoucher(Integer id) {
        if (!voucherRepository.existsById(id)) {
            throw new AppException(ErrorCode.VOUCHER_NOT_FOUND);
        }
        voucherRepository.deleteById(id);
    }

    // --- Private Helper Methods ---

    private void validateEligibility(Voucher voucher, BigDecimal orderAmount) {
        LocalDateTime now = LocalDateTime.now();

        User user = currentUserService.getCurrentUser();

        // 1. Kiểm tra thời gian hiệu lực
        if (voucher.getStartDate() != null && now.isBefore(voucher.getStartDate())) {
            throw new AppException(ErrorCode.VOUCHER_NOT_STARTED);
        }
        if (voucher.getEndDate() != null && now.isAfter(voucher.getEndDate())) {
            throw new AppException(ErrorCode.VOUCHER_EXPIRED);
        }

        // 2. Kiểm tra tổng lượt dùng toàn sàn
        if (voucher.getUsageLimit() != null && voucher.getUsedCount() >= voucher.getUsageLimit()) {
            throw new AppException(ErrorCode.VOUCHER_OUT_OF_STOCK);
        }

        // 3. Kiểm tra giá trị đơn hàng tối thiểu
        if (voucher.getMinOrderAmount() != null && orderAmount.compareTo(voucher.getMinOrderAmount()) < 0) {
            throw new AppException(ErrorCode.ORDER_AMOUNT_NOT_ENOUGH);
        }

        // 4. Kiểm tra giới hạn số lần sử dụng của riêng User này
        if (voucher.getLimitPerUser() != null && user.getId() != null) {
            long usedByUser = voucherUsageRepository.countByUserIdAndVoucherId(user.getId(), voucher.getId());
            if (usedByUser >= voucher.getLimitPerUser()) {
                throw new AppException(ErrorCode.VOUCHER_USER_LIMIT_REACHED);
            }
        }
    }

    private BigDecimal calculateDiscount(Voucher voucher, BigDecimal targetAmount) {
        if (targetAmount == null || targetAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal discount;
        if (voucher.getDiscountType() == DiscountType.PERCENT) {
            discount = targetAmount.multiply(voucher.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            if (voucher.getMaxDiscountAmount() != null && discount.compareTo(voucher.getMaxDiscountAmount()) > 0) {
                discount = voucher.getMaxDiscountAmount();
            }
        } else {
            discount = voucher.getDiscountValue();
        }

        return discount.min(targetAmount);
    }

    private void validateVoucherConfig(VoucherAdminRequest request) {
        if (request.getStartDate() != null && request.getEndDate() != null
                && request.getStartDate().isAfter(request.getEndDate())) {
            throw new AppException(ErrorCode.INVALID_PROMOTION_DATE);
        }
        if (request.getDiscountType() == DiscountType.PERCENT
                && request.getDiscountValue().compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new AppException(ErrorCode.INVALID_DISCOUNT_PERCENT);
        }
    }

}