package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.OrderItemResponse;
import com.bootcamp.backend.entity.OrderItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class OrderItemMapper {

    public OrderItemResponse toResponse(OrderItem item) {
        String authorName = (item.getBook() != null && item.getBook().getAuthor() != null)
                ? item.getBook().getAuthor().getName()
                : "—";

        String categoryName = (item.getBook() != null && item.getBook().getCategory() != null)
                ? item.getBook().getCategory().getName()
                : "—";

        return OrderItemResponse.builder()
                .id(item.getId())
                .bookId(item.getBook().getId())
                .bookTitle(item.getBook().getTitle())
                .imageUrl(item.getBook().getImageUrl())
                .price(item.getPrice())
                .quantity(item.getQuantity())
                .subTotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                // Map thêm 2 trường này
                .authorName(authorName)
                .categoryName(categoryName)
                .build();
    }
}