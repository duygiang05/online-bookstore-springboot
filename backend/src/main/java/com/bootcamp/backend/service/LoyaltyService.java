package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.response.LoyaltyResponse;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class LoyaltyService {

    private final OrderRepository orderRepository;

    // CÁC MỐC THĂNG HẠNG & GIỮ HẠNG THEO BỘ LUẬT CỦA DUY GIANG
    private static final BigDecimal GOLD_THRESHOLD = new BigDecimal("1000000");        // 1tr: Lên Vàng
    private static final BigDecimal KEEP_GOLD_THRESHOLD = new BigDecimal("2000000");   // 2tr: Giữ Vàng
    private static final BigDecimal DIAMOND_THRESHOLD = new BigDecimal("3000000");     // 3tr: Lên Kim Cương
    private static final BigDecimal KEEP_DIAMOND_THRESHOLD = new BigDecimal("5000000"); // 5tr: Giữ Kim Cương
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public LoyaltyResponse getMyLoyaltyInfo() {
        User user = currentUserService.getCurrentUser();

        // 2. Xác định đợt 6 tháng hiện tại (Đợt 1: T1-T6 | Đợt 2: T7-T12)
        LocalDate now = LocalDate.now();
        int currentYear = now.getYear();

        LocalDateTime startDate;
        LocalDateTime endDate;

        if (now.getMonthValue() <= 6) {
            startDate = LocalDateTime.of(currentYear, 1, 1, 0, 0, 0);
            endDate = LocalDateTime.of(currentYear, 6, 30, 23, 59, 59);
        } else {
            startDate = LocalDateTime.of(currentYear, 7, 1, 0, 0, 0);
            endDate = LocalDateTime.of(currentYear, 12, 31, 23, 59, 59);
        }

        // 3. Query tổng chi tiêu đơn COMPLETED trong đợt hiện tại từ DB
        Object[] queryResult = orderRepository.getOrderSummaryByPeriod(user.getId(), startDate, endDate);

        BigDecimal currentSpent = BigDecimal.ZERO;
        if (queryResult != null && queryResult.length > 0) {
            Object[] row = (queryResult[0] instanceof Object[]) ? (Object[]) queryResult[0] : queryResult;
            if (row[1] != null) {
                if (row[1] instanceof BigDecimal) {
                    currentSpent = (BigDecimal) row[1];
                } else if (row[1] instanceof Number) {
                    currentSpent = BigDecimal.valueOf(((Number) row[1]).doubleValue());
                }
            }
        }

        // 4. ÁP DỤNG LOGIC THĂNG HẠNG & GIỮ HẠNG
        String currentTier = "Hạng Bạc";
        String nextTier = "Hạng Vàng";
        BigDecimal targetSpent = GOLD_THRESHOLD;
        String statusNote = "";

        if (currentSpent.compareTo(DIAMOND_THRESHOLD) >= 0) {
            // --- HẠNG KIM CƯƠNG (>= 3tr) ---
            currentTier = "Hạng Kim Cương";

            if (currentSpent.compareTo(KEEP_DIAMOND_THRESHOLD) >= 0) {
                nextTier = null;
                targetSpent = KEEP_DIAMOND_THRESHOLD;
                statusNote = "🎉 Bạn đã tích đủ 5.000.000 đ để GIỮ HẠNG Kim Cương cho kỳ sau!";
            } else {
                nextTier = "Giữ Hạng Kim Cương (5tr)";
                targetSpent = KEEP_DIAMOND_THRESHOLD;
                statusNote = "để GIỮ HẠNG Kim Cương cho kỳ sau!";
            }

        } else if (currentSpent.compareTo(GOLD_THRESHOLD) >= 0) {
            // --- HẠNG VÀNG (1tr đến dưới 3tr) ---
            currentTier = "Hạng Vàng";

            // Kiểm tra xem đã đạt mốc 2tr giữ hạng Vàng hay chưa
            if (currentSpent.compareTo(KEEP_GOLD_THRESHOLD) >= 0) {
                // Đã đủ 2tr để giữ Hạng Vàng -> Mục tiêu tiếp theo là Lên Kim Cương (3tr)
                nextTier = "Hạng Kim Cương";
                targetSpent = DIAMOND_THRESHOLD;
                statusNote = "🎉 Bạn đã đủ 2.000.000 đ giữ Hạng Vàng! Tiến lên Kim Cương chỉ còn ít nữa!";
            } else {
                // Đạt từ 1tr - dưới 2tr -> Mục tiêu ưu tiên là đủ 2tr để GIỮ HẠNG VÀNG
                nextTier = "Giữ Hạng Vàng (2tr)";
                targetSpent = KEEP_GOLD_THRESHOLD;
                statusNote = "để GIỮ HẠNG Vàng cho kỳ sau!";
            }

        } else {
            // --- HẠNG BẠC (< 1tr) ---
            currentTier = "Hạng Bạc";
            nextTier = "Hạng Vàng";
            targetSpent = GOLD_THRESHOLD;
        }

        // 5. Tính số tiền còn thiếu & % tiến trình
        BigDecimal neededSpent = BigDecimal.ZERO;
        int progressPercent = 100;

        if (targetSpent.compareTo(currentSpent) > 0) {
            neededSpent = targetSpent.subtract(currentSpent);
            progressPercent = currentSpent.multiply(new BigDecimal("100"))
                    .divide(targetSpent, 0, RoundingMode.HALF_UP)
                    .intValue();
            if (progressPercent > 100) progressPercent = 100;
        }

        // 🟡 6. TÍNH G-POINTS THEO TỶ LỆ HẠNG: BẠC (1%), VÀNG (2%), KIM CƯƠNG (5%)
        BigDecimal pointRate = new BigDecimal("0.01"); // Mặc định Hạng Bạc: 1%

        if ("Hạng Kim Cương".equals(currentTier)) {
            pointRate = new BigDecimal("0.05"); // Hạng Kim Cương: 5%
        } else if ("Hạng Vàng".equals(currentTier)) {
            pointRate = new BigDecimal("0.02"); // Hạng Vàng: 2%
        }

        // Tính tổng G-Points được nhân theo hệ số rank
        Integer gPoints = currentSpent.multiply(pointRate).setScale(0, RoundingMode.HALF_UP).intValue();

        return new LoyaltyResponse(
                currentTier,
                nextTier,
                currentSpent,
                targetSpent,
                neededSpent,
                progressPercent,
                gPoints,
                endDate.toLocalDate().toString(),
                statusNote
        );
    }
}