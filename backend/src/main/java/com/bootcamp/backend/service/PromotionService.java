package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.ApplyPromotionRequest;
import com.bootcamp.backend.dto.request.PromotionRequest;
import com.bootcamp.backend.dto.response.PromotionResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.BookStatus;
import com.bootcamp.backend.entity.DiscountType;
import com.bootcamp.backend.entity.Promotion;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.PromotionMapper;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.PromotionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promotionRepository;
    private final PromotionMapper promotionMapper;
    private final BookRepository bookRepository;

    // 1. Lấy tất cả khuyến mãi (Dành cho Admin)
    public List<PromotionResponse> getAllPromotions() {
        return promotionRepository.findAll()
                .stream()
                .map(promotionMapper::toResponse)
                .toList();
    }

    // 2. Lấy danh sách TẤT CẢ ưu đãi đang còn hiệu lực
    public List<PromotionResponse> getAllActivePromotions() {
        return promotionRepository.findAllActivePromotions(LocalDateTime.now())
                .stream()
                .map(promotionMapper::toResponse)
                .toList();
    }

    // 3. Lấy khuyến mãi theo ID
    public PromotionResponse getPromotionById(Integer id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        return promotionMapper.toResponse(promotion);
    }

    // 4. Tạo chương trình khuyến mãi mới 
    @Transactional
    public PromotionResponse createPromotion(PromotionRequest request) {
        if (promotionRepository.existsByName(request.getName())) {
            throw new AppException(ErrorCode.PROMOTION_NAME_EXISTS);
        }

        validatePromotionLogic(request.getDiscountType(), request.getDiscountValue(), request.getStartDate(), request.getEndDate());

        Promotion promotion = promotionMapper.toEntity(request);
        Promotion saved = promotionRepository.save(promotion);
        return promotionMapper.toResponse(saved);
    }

    // 5. Cập nhật khuyến mãi
    @Transactional
    public PromotionResponse updatePromotion(Integer id, PromotionRequest request) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        if (request.getName() != null && promotionRepository.existsByNameAndIdNot(request.getName(), id)) {
            throw new AppException(ErrorCode.PROMOTION_NAME_EXISTS);
        }

        validatePromotionLogic(
                request.getDiscountType() != null ? request.getDiscountType() : promotion.getDiscountType(),
                request.getDiscountValue() != null ? request.getDiscountValue() : promotion.getDiscountValue(),
                request.getStartDate() != null ? request.getStartDate() : promotion.getStartDate(),
                request.getEndDate() != null ? request.getEndDate() : promotion.getEndDate()
        );

        promotionMapper.updateEntityFromRequest(request, promotion);
        Promotion updated = promotionRepository.save(promotion);
        return promotionMapper.toResponse(updated);
    }

    // 6. Bật / Tắt trạng thái Active
    @Transactional
    public PromotionResponse toggleActiveStatus(Integer id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        promotion.setActive(!promotion.getActive());
        Promotion updated = promotionRepository.save(promotion);
        return promotionMapper.toResponse(updated);
    }

    // 7. Xóa khuyến mãi
    @Transactional
    public void deletePromotion(Integer id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        List<Book> books = bookRepository.findByPromotionId(id);
        for (Book book : books) {
            book.setPromotion(null);
        }
        bookRepository.saveAll(books);

        promotionRepository.delete(promotion);
    }

    // HÀM BỔ TRỢ VALIDATE LOGIC NGÀY THÁNG VÀ GIÁ TRỊ GIẢM
    private void validatePromotionLogic(DiscountType discountType, BigDecimal discountValue, LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new AppException(ErrorCode.INVALID_PROMOTION_DATE);
        }

        if (discountType == DiscountType.PERCENT && discountValue.compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new AppException(ErrorCode.INVALID_DISCOUNT_PERCENT);
        }
    }

    //GAN KHUYEN MAI
    @Transactional
    public void applyPromotionToTargets(Integer promotionId, ApplyPromotionRequest request) {
        Promotion promotion = promotionRepository.findById(promotionId)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        if ("BOOKS".equalsIgnoreCase(request.getApplyType())) {
            if (request.getBookIds() != null && !request.getBookIds().isEmpty()) {
                // Lấy danh sách sách và gán promotionId
                List<Book> books = bookRepository.findAllById(request.getBookIds());
                for (Book book : books) {
                    book.setPromotion(promotion);
                }
                bookRepository.saveAll(books);
            }
        } else if ("CATEGORY".equalsIgnoreCase(request.getApplyType())) {
            if (request.getCategoryId() != null) {
                // Lấy toàn bộ sách thuộc Thể loại đó và gán promotionId
                List<Book> books = bookRepository.findByCategoryId(request.getCategoryId());
                for (Book book : books) {
                    book.setPromotion(promotion);
                }
                bookRepository.saveAll(books);
            }
        }
    }
}