package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Integer> {

    boolean existsByName(String name);

    boolean existsByNameAndIdNot(String name, Integer id);

    // LẤY TẤT CẢ ƯU ĐÃI ĐANG CÓ HIỆU LỰC TẠI THỜI ĐIỂM HIỆN TẠI
    @Query("""
        SELECT p FROM Promotion p 
        WHERE p.active = true 
          AND p.startDate <= :now 
          AND p.endDate >= :now
        ORDER BY p.createdAt DESC
    """)
    List<Promotion> findAllActivePromotions(LocalDateTime now);

    // LẤY TẤT CẢ ĐỢT FLASH SALE ĐANG DIỄN RA
    @Query("""
        SELECT p FROM Promotion p 
        WHERE p.active = true 
          AND p.isFlashSale = true 
          AND p.startDate <= :now 
          AND p.endDate >= :now
        ORDER BY p.discountValue DESC
    """)
    List<Promotion> findAllActiveFlashSales(LocalDateTime now);
}