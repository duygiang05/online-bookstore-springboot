package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CheckoutVoucherRequest;
import com.bootcamp.backend.dto.request.VoucherAdminRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.CheckoutVoucherResponse;
import com.bootcamp.backend.dto.response.VoucherResponse;
import com.bootcamp.backend.service.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    // ================= CLIENT  =================

    // 1. Lấy danh sách voucher đang hoạt động
    @GetMapping
    public ApiResponse<List<VoucherResponse>> getAllVouchers() {
        return ApiResponse.success(voucherService.getAllVouchers());
    }

    // 2. Lấy chi tiết 1 voucher theo ID
    @GetMapping("/{voucherId}")
    public ApiResponse<VoucherResponse> getVoucherDetail(@PathVariable Integer voucherId) {
        return ApiResponse.success(voucherService.getVoucherDetail(voucherId));
    }

    // 3. Tính toán trước số tiền giảm khi Checkout
    @PostMapping("/checkout-preview")
    public ApiResponse<CheckoutVoucherResponse> previewCheckout(@Valid @RequestBody CheckoutVoucherRequest request) {
        return ApiResponse.success(voucherService.applyCheckoutVouchers(request));
    }

    // ================= ADMIN  =================

    // 4. Admin lấy tất cả voucher (bao gồm cả tắt/hết hạn)
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<VoucherResponse>> getAllVouchersForAdmin() {
        return ApiResponse.success(voucherService.getAllVouchersForAdmin());
    }

    // 5. Admin tạo voucher mới
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<VoucherResponse> createVoucher(@Valid @RequestBody VoucherAdminRequest request) {
        return ApiResponse.success(voucherService.createVoucher(request));
    }

    // 6. Admin cập nhật voucher
    @PutMapping("/{voucherId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<VoucherResponse> updateVoucher(@PathVariable Integer voucherId,
                                                      @Valid @RequestBody VoucherAdminRequest request) {
        return ApiResponse.success(voucherService.updateVoucher(voucherId, request));
    }

    // 7. Admin bật / tắt trạng thái kích hoạt
    @PatchMapping("/{voucherId}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> toggleVoucherStatus(@PathVariable Integer voucherId) {
        voucherService.toggleVoucherStatus(voucherId);
        return ApiResponse.success("Cập nhật trạng thái thành công");
    }

    // 8. Admin xóa voucher
    @DeleteMapping("/{voucherId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> deleteVoucher(@PathVariable Integer voucherId) {
        voucherService.deleteVoucher(voucherId);
        return ApiResponse.success("Xóa voucher thành công");
    }
}