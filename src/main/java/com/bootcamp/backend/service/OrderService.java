package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CheckoutItemRequest;
import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.entity.*;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.repository.*;
import com.bootcamp.backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@RequiredArgsConstructor
@Service
public class OrderService {
    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;


    //GET ALL FOR ADMIN
    public List<Order> getAll() {
        return orderRepository.findAll();
    }

    //GET ALL BY ORDER ID
    public List<OrderItem> getOrderDetails(Integer orderId) {

        User user = currentUserService.getCurrentUser();

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }

        return orderItemRepository.findByOrderId(orderId);
    }

    //GET ALL ORDER BY USER ID
    public List<Order> getAllMyOrders() {
        User user = currentUserService.getCurrentUser();

        return orderRepository.findByUserId(user.getId());
    }

    //CHECK OUT ORDER
    @Transactional
    public Order checkout(CheckoutRequest request) {
        //tim user theo username
        User user = currentUserService.getCurrentUser();

        //map luu cart_item_id va quantity
        Map<CartItem,Integer> validCartItems = new HashMap<>();

        double totalAmount = 0.0;
        //duyet toan bo cart
        for(CheckoutItemRequest items : request.getItems()) {
            CartItem cartItem = cartItemRepository
                    .findById(items.getCartItemId())
                    .orElseThrow(() -> new AppException(ErrorCode.CART_ITEM_NOT_FOUND));

            if (!cartItem.getCart().getUser().getId().equals(user.getId())) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }

            Book book = cartItem.getBook();

            //check ton kho
            if(items.getQuantity() > book.getQuantity()) {
                throw  new AppException(ErrorCode.OUT_OF_STOCK);
            }

            //tinh tong tien
            totalAmount += items.getQuantity() * book.getPrice();
            validCartItems.put(cartItem,items.getQuantity());
        }

        //TAO ORDER
        Order order = new Order();

        order.setTotalAmount(totalAmount);
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        orderRepository.save(order);

        for (Map.Entry<CartItem,Integer> entry : validCartItems.entrySet()) {

            CartItem cartItem = entry.getKey();

            Integer quantity = entry.getValue();

            Book book = cartItem.getBook();

            // 1. Tạo OrderItem
            OrderItem orderItem = new OrderItem();

            orderItem.setBook(book);
            orderItem.setQuantity(quantity);
            orderItem.setPrice(book.getPrice());
            orderItem.setOrder(order);

            orderItemRepository.save(orderItem);

            // 2. Giảm số lượng Book
            book.setQuantity(book.getQuantity() - quantity);
            bookRepository.save(book);

            // 3. Update Cart
            if(quantity.equals(cartItem.getQuantity())) {
                cartItemRepository.deleteById(cartItem.getId());
            }
            else {
                cartItem.setQuantity(cartItem.getQuantity() - quantity);
                cartItemRepository.save(cartItem);
            }
        }

        return order;
    }
}
