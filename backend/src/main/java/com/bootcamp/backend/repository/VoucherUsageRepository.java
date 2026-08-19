package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.VoucherUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoucherUsageRepository extends JpaRepository<VoucherUsage, Long> {
    long countByUserIdAndVoucherId(Integer userId, Integer voucherId);

    // Tìm tất cả voucher đã áp dụng cho 1 đơn hàng
    List<VoucherUsage> findByOrderId(Integer orderId);
}