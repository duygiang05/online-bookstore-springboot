package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Integer> {

    List<Voucher> findAllByIsActiveTrue();

    Optional<Voucher> findByCodeAndIsActiveTrue(String code);

    // Lấy tất cả voucher đang còn hiệu lực
    @Query("SELECT v FROM Voucher v WHERE v.isActive = true " +
            "AND (v.startDate IS NULL OR v.startDate <= :now) " +
            "AND (v.endDate IS NULL OR v.endDate >= :now)")
    List<Voucher> findAvailableVouchers(@Param("now") LocalDateTime now);

    // Atomic update chống vượt quá usageLimit
    @Modifying
    @Query("UPDATE Voucher v SET v.usedCount = v.usedCount + 1 " +
            "WHERE v.code = :code AND v.isActive = true " +
            "AND (v.usageLimit IS NULL OR v.usedCount < v.usageLimit)")
    int increaseUsedCount(@Param("code") String code);

    // Hoàn lượt khi huỷ đơn
    @Modifying
    @Query("UPDATE Voucher v SET v.usedCount = v.usedCount - 1 " +
            "WHERE v.id = :voucherId AND v.usedCount > 0")
    void decreaseUsedCountById(@Param("voucherId") Integer voucherId);

}