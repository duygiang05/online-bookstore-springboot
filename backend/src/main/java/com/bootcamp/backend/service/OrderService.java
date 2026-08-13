package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CheckoutItemRequest;
import com.bootcamp.backend.dto.request.CheckoutRequest;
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
    private final OrderMapper orderMapper;
    private final OrderItemMapper orderItemMapper;

    //================ PRIVATE ===================

    private Order findOrder(Integer id){
        return orderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));
    }

    private OrderResponse toResponse(Order order){

        OrderResponse response = orderMapper.toResponse(order);

        List<OrderItemResponse> items = orderItemRepository
                .findByOrderId(order.getId())
                .stream()
                .map(orderItemMapper::toResponse)
                .toList();

        response.setItems(items);

        return response;
    }

    private boolean isValidStatusTransition(OrderStatus current, OrderStatus next){

        return switch (current){
            case PENDING -> next == OrderStatus.CONFIRMED || next == OrderStatus.CANCELLED;
            case CONFIRMED -> next == OrderStatus.SHIPPING;
            case SHIPPING -> next == OrderStatus.COMPLETED;
            case COMPLETED, CANCELLED -> false;
        };
    }
    //================ ADMIN ===================

    public List<OrderResponse> getAll(){

        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    //UPDATE STATUS (ADMIN)
    public OrderResponse updateStatus(Integer id, OrderStatus status){

        Order order = findOrder(id);

        if(!isValidStatusTransition(order.getStatus(), status)){
            throw new AppException(ErrorCode.INVALID_ORDER_STATUS);
        }

        order.setStatus(status);

        orderRepository.save(order);

        return toResponse(order);

    }

    //================ USER ===================

    //GET ORDER DETAIL
    public OrderResponse getOrderDetails(Integer orderId){

        User user = currentUserService.getCurrentUser();

        Order order = findOrder(orderId);

        if(!"ADMIN".equalsIgnoreCase(user.getRole()) && !order.getUser().getId().equals(user.getId())){
            throw new AppException(ErrorCode.FORBIDDEN);
        }

        return toResponse(order);
    }

    //GET ALL ORDER
    public List<OrderResponse> getAllMyOrders(){

        User user = currentUserService.getCurrentUser();

        return orderRepository.findByUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    //GET SUMMARY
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
    public OrderResponse checkout(CheckoutRequest request){

        User user = currentUserService.getCurrentUser();

        Map<CartItem,Integer> validCartItems = new HashMap<>();

        BigDecimal totalAmount = BigDecimal.ZERO;

        for(CheckoutItemRequest item : request.getItems()){

            CartItem cartItem = cartItemRepository.findById(item.getCartItemId())
                    .orElseThrow(() -> new AppException(ErrorCode.CART_ITEM_NOT_FOUND));

            if(!cartItem.getCart().getUser().getId().equals(user.getId())){
                throw new AppException(ErrorCode.FORBIDDEN);
            }

            Book book = cartItem.getBook();

            if(item.getQuantity() > book.getStock()){
                throw new AppException(ErrorCode.OUT_OF_STOCK);
            }

            BigDecimal subTotal = book.getCurrentPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()));

            totalAmount = totalAmount.add(subTotal);
            validCartItems.put(cartItem,item.getQuantity());
        }

        Order order = new Order();

        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setTotalAmount(totalAmount);

        order.setReceiverName(request.getReceiverName());
        order.setReceiverPhone(request.getReceiverPhone());
        order.setShippingAddress(request.getShippingAddress());

        orderRepository.save(order);

        for(Map.Entry<CartItem,Integer> entry : validCartItems.entrySet()){

            CartItem cartItem = entry.getKey();

            Integer quantity = entry.getValue();

            Book book = cartItem.getBook();

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setBook(book);
            orderItem.setQuantity(quantity);
            orderItem.setPrice(book.getCurrentPrice());

            orderItemRepository.save(orderItem);

            // cập nhật tồn kho
            book.setStock(book.getStock() - quantity);
            //cập nhật đã bán
            book.setSold(book.getSold() + quantity);

            // cập nhật giỏ hàng
            cartItemRepository.delete(cartItem);
        }

        return toResponse(order);
    }

}