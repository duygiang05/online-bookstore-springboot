package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CheckoutItemRequest;
import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.dto.request.CheckoutVoucherRequest;
import com.bootcamp.backend.dto.response.CheckoutVoucherResponse;
import com.bootcamp.backend.dto.response.OrderItemResponse;
import com.bootcamp.backend.dto.response.OrderResponse;
import com.bootcamp.backend.dto.response.OrderSummaryResponse;
import com.bootcamp.backend.entity.*;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.OrderItemMapper;
import com.bootcamp.backend.mapper.OrderMapper;
import com.bootcamp.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
@Service
public class OrderService {

    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final BookRepository bookRepository;
    private final CurrentUserService currentUserService;
    private final VoucherService voucherService;
    private final VoucherRepository voucherRepository;
    private final VoucherUsageRepository voucherUsageRepository;
    private final OrderMapper orderMapper;
    private final OrderItemMapper orderItemMapper;
    private final NotificationService notificationService;

    //================ PRIVATE HELPER METHODS ===================

    private Order findOrder(Integer id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));
    }

    private OrderResponse toResponse(Order order) {
        OrderResponse response = orderMapper.toResponse(order);

        List<OrderItemResponse> items = orderItemRepository
                .findByOrderId(order.getId())
                .stream()
                .map(orderItemMapper::toResponse)
                .toList();

        response.setItems(items);
        return response;
    }

    private boolean isValidStatusTransition(OrderStatus current, OrderStatus next) {
        return switch (current) {
            case PENDING -> next == OrderStatus.CONFIRMED || next == OrderStatus.CANCELLED;
            case CONFIRMED -> next == OrderStatus.SHIPPING || next == OrderStatus.CANCELLED;
            case SHIPPING -> next == OrderStatus.COMPLETED;
            case COMPLETED, CANCELLED -> false;
        };
    }

    // Hoàn kho và hoàn voucher thông qua bảng trung gian voucher_usages
    private void handleOrderCancellation(Order order) {
        // 1. Hoàn lại tồn kho và số lượng đã bán của sách
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        for (OrderItem item : items) {
            Book book = item.getBook();
            book.setStock(book.getStock() + item.getQuantity());
            book.setSold(Math.max(0, book.getSold() - item.getQuantity()));
            bookRepository.save(book);
        }

        // 2. Hoàn lại lượt dùng cho toàn bộ voucher gắn với đơn hàng này
        List<VoucherUsage> usages = voucherUsageRepository.findByOrderId(order.getId());
        for (VoucherUsage usage : usages) {
            voucherRepository.decreaseUsedCountById(usage.getVoucherId());
        }
    }

    //================ ADMIN ===================

    public List<OrderResponse> getAll() {
        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // UPDATE STATUS (ADMIN)
    @Transactional
    public OrderResponse updateStatus(Integer id, OrderStatus status) {
        Order order = findOrder(id);

        if (!isValidStatusTransition(order.getStatus(), status)) {
            throw new AppException(ErrorCode.INVALID_ORDER_STATUS);
        }

        // Nếu chuyển trạng thái sang CANCELLED thì thực hiện hoàn kho và hoàn voucher
        if (status == OrderStatus.CANCELLED) {
            handleOrderCancellation(order);
        }

        order.setStatus(status);
        orderRepository.save(order);

        String title;
        String message;

        switch (status) {
            case CONFIRMED -> {
                title = "Đơn hàng đã được xác nhận ✅";
                message = "Đơn hàng #" + order.getId() + " đã được xác nhận và đang được đóng gói chuẩn bị giao.";
            }
            case SHIPPING -> {
                title = "Đơn hàng đang được giao 🚚";
                message = "Đơn hàng #" + order.getId() + " đang trên đường vận chuyển tới địa chỉ nhận hàng của bạn.";
            }
            case COMPLETED -> {
                title = "Giao hàng thành công 🎉";
                message = "Đơn hàng #" + order.getId() + " đã giao thành công. Chúc bạn có những trải nghiệm đọc sách tuyệt vời!";
            }
            case CANCELLED -> {
                title = "Đơn hàng đã bị hủy ❌";
                message = "Đơn hàng #" + order.getId() + " đã được hủy. Các voucher sử dụng (nếu có) đã được hoàn lại vào tài khoản.";
            }
            default -> {
                title = "Cập nhật đơn hàng #" + order.getId();
                message = "Đơn hàng của bạn đã chuyển sang trạng thái: " + status;
            }
        }

        notificationService.sendNotification(
                order.getUser().getId(),
                title,
                message,
                NotificationType.ORDER,
                order.getId()
        );

        return toResponse(order);
    }

    //================ USER ===================

    // GET ORDER DETAIL
    public OrderResponse getOrderDetails(Integer orderId) {
        User user = currentUserService.getCurrentUser();
        Order order = findOrder(orderId);

        if (!"ADMIN".equalsIgnoreCase(user.getRole()) && !order.getUser().getId().equals(user.getId())) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }

        return toResponse(order);
    }

    // GET ALL ORDER
    public List<OrderResponse> getAllMyOrders() {
        User user = currentUserService.getCurrentUser();

        return orderRepository.findByUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET SUMMARY
    @Transactional(readOnly = true)
    public OrderSummaryResponse getOrderSummary() {
        User user = currentUserService.getCurrentUser();
        Object[] queryResult = orderRepository.getOrderSummaryByUserId(user.getId());

        if (queryResult == null || queryResult.length == 0) {
            return new OrderSummaryResponse(0, BigDecimal.ZERO);
        }

        Object[] row;
        if (queryResult[0] instanceof Object[]) {
            row = (Object[]) queryResult[0];
        } else {
            row = queryResult;
        }

        Integer totalOrders = (row[0] != null) ? ((Number) row[0]).intValue() : 0;

        BigDecimal totalSpent = BigDecimal.ZERO;
        if (row[1] != null) {
            if (row[1] instanceof BigDecimal) {
                totalSpent = (BigDecimal) row[1];
            } else if (row[1] instanceof Number) {
                totalSpent = BigDecimal.valueOf(((Number) row[1]).doubleValue());
            }
        }

        return new OrderSummaryResponse(totalOrders, totalSpent);
    }

    //================ CHECKOUT ===================

    @Transactional
    public OrderResponse checkout(CheckoutRequest request) {
        User user = currentUserService.getCurrentUser();

        Map<CartItem, Integer> validCartItems = new HashMap<>();
        BigDecimal totalItemsAmount = BigDecimal.ZERO;

        // 1. Validate giỏ hàng, tồn kho và tính tổng tiền hàng ban đầu
        for (CheckoutItemRequest item : request.getItems()) {
            CartItem cartItem = cartItemRepository.findById(item.getCartItemId())
                    .orElseThrow(() -> new AppException(ErrorCode.CART_ITEM_NOT_FOUND));

            if (!cartItem.getCart().getUser().getId().equals(user.getId())) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }

            Book book = cartItem.getBook();

            if (item.getQuantity() > book.getStock()) {
                throw new AppException(ErrorCode.OUT_OF_STOCK);
            }

            BigDecimal subTotal = book.getCurrentPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()));

            totalItemsAmount = totalItemsAmount.add(subTotal);
            validCartItems.put(cartItem, item.getQuantity());
        }

        // 2. Tính toán Voucher (nếu có truyền danh sách mã)
        BigDecimal shippingFee = request.getShippingFee() != null ? request.getShippingFee() : BigDecimal.ZERO;
        BigDecimal finalPaymentAmount = totalItemsAmount.add(shippingFee);
        List<CheckoutVoucherResponse.VoucherAppliedDetail> appliedVouchers = List.of();

        if (request.getVoucherCodes() != null && !request.getVoucherCodes().isEmpty()) {
            CheckoutVoucherRequest voucherRequest = new CheckoutVoucherRequest();
            voucherRequest.setOrderAmount(totalItemsAmount);
            voucherRequest.setShippingFee(shippingFee);
            voucherRequest.setVoucherCodes(request.getVoucherCodes());

            CheckoutVoucherResponse voucherCalculation = voucherService.applyCheckoutVouchers(voucherRequest);
            finalPaymentAmount = voucherCalculation.getTotalPayment();
            appliedVouchers = voucherCalculation.getAppliedVouchers();
        }

        // 3. Tạo Entity Order
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setTotalAmount(finalPaymentAmount); // Tổng tiền thực tế khách cần trả sau khi trừ voucher
        order.setReceiverName(request.getReceiverName());
        order.setReceiverPhone(request.getReceiverPhone());
        order.setShippingAddress(request.getShippingAddress());

        Order savedOrder = orderRepository.save(order);

        // 4. Chính thức trừ lượt dùng Voucher và lưu vết vào bảng VoucherUsage
        for (CheckoutVoucherResponse.VoucherAppliedDetail applied : appliedVouchers) {
            voucherService.recordVoucherUsage(
                    applied.getCode(),
                    savedOrder.getId(),
                    applied.getDiscountAmount()
            );
        }

        // 5. Lưu từng OrderItem, trừ kho sách, cộng số lượng đã bán, xóa item khỏi giỏ hàng
        for (Map.Entry<CartItem, Integer> entry : validCartItems.entrySet()) {
            CartItem cartItem = entry.getKey();
            Integer quantity = entry.getValue();
            Book book = cartItem.getBook();

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setBook(book);
            orderItem.setQuantity(quantity);
            orderItem.setPrice(book.getCurrentPrice());

            orderItemRepository.save(orderItem);

            // Cập nhật tồn kho & số lượng đã bán
            book.setStock(book.getStock() - quantity);
            book.setSold(book.getSold() + quantity);
            bookRepository.save(book);

            // Xóa khỏi giỏ hàng
            cartItemRepository.delete(cartItem);
        }

        notificationService.sendNotification(
                user.getId(),
                "Đặt hàng thành công! 📦",
                "Đơn hàng #" + savedOrder.getId() + " tổng thanh toán " + savedOrder.getTotalAmount() + " ₫ đã được tiếp nhận.",
                NotificationType.ORDER,
                savedOrder.getId()
        );
        return toResponse(savedOrder);
    }
}