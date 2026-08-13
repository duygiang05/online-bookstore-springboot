package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order,Integer> {
    List<Order> findByUserId(Integer id);

    @Query("SELECT " +
            "  COUNT(CASE WHEN o.status != 'CANCELLED' THEN 1 END), " +
            "  COALESCE(SUM(CASE WHEN o.status = 'COMPLETED' THEN o.totalAmount ELSE 0 END), 0) " +
            "FROM Order o " +
            "WHERE o.user.id = :userId")
    Object[] getOrderSummaryByUserId(@Param("userId") Integer userId);

    @Query("SELECT " +
            "  COUNT(CASE WHEN o.status != 'CANCELLED' THEN 1 END), " +
            "  COALESCE(SUM(CASE WHEN o.status = 'COMPLETED' THEN o.totalAmount ELSE 0 END), 0) " +
            "FROM Order o " +
            "WHERE o.user.id = :userId " +
            "  AND o.createdAt >= :startDate " +
            "  AND o.createdAt <= :endDate")
    Object[] getOrderSummaryByPeriod(
            @Param("userId") Integer userId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}
