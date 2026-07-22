package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CheckoutItemRequest;
import com.bootcamp.backend.dto.request.CheckoutRequest;
import com.bootcamp.backend.entity.*;
import com.bootcamp.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class OrderService {
    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public OrderService(OrderItemRepository orderItemRepository, OrderRepository orderRepository, CartItemRepository cartItemRepository, BookRepository bookRepository, UserRepository userRepository) {
        this.orderItemRepository = orderItemRepository;
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    //GET ALL BY ORDER ID
    public List<OrderItem> getOrderDetails(Integer id) {
        return orderItemRepository.findByOrderId(id);
    }

    //GET ALL ORDER BY USER ID
    public List<Order> getAllMyOrders(Integer id) {
        return orderRepository.findByUserId(id);
    }

    //CHECK OUT ORDER
    @Transactional
    public Order checkout(CheckoutRequest request,Integer userId) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Map<CartItem,Integer> validCartItems = new HashMap<>();

        double totalAmount = 0.0;
        for(CheckoutItemRequest items : request.getItems()) {
            CartItem cartItem = cartItemRepository
                    .findById(items.getCartItemId())
                    .orElseThrow(()->new RuntimeException("CartItem not found"));

            Book book = cartItem.getBook();

            if(!Objects.equals(cartItem.getCart().getUser().getId(), userId)) {
                throw new RuntimeException("User is not valid");
            }

            if(items.getQuantity() > book.getQuantity()) {
                throw  new RuntimeException("Sold out");
            }

            if(items.getQuantity() > cartItem.getQuantity()) {
                throw  new RuntimeException("Not valid quantity");
            }

            totalAmount += items.getQuantity() * book.getPrice();
            validCartItems.put(cartItem,items.getQuantity());
        }

        User user = userRepository.findById(userId).orElseThrow(()->new RuntimeException("User not found"));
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
