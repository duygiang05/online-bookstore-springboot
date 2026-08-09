package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.dto.response.OrderItemResponse;
import com.bootcamp.backend.entity.OrderItem;
import com.bootcamp.backend.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class OrderItemMapper {

    private final BookService bookService;
    private final BookMapper bookMapper;

    public OrderItemResponse toResponse(OrderItem item) {
        BookResponse bookResponse = null;

        if (item.getBook() != null) {
            bookResponse = bookMapper.toResponse(item.getBook());

            bookService.applyPromotionDetails(item.getBook(), bookResponse);
        }

        return OrderItemResponse.builder()
                .id(item.getId())
                .price(item.getPrice())
                .quantity(item.getQuantity())
                .subTotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .bookResponse(bookResponse)
                .build();
    }
}