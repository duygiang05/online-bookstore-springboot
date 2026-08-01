package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.OrderItemResponse;
import com.bootcamp.backend.entity.OrderItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class OrderItemMapper {

    public OrderItemResponse toResponse(OrderItem item){

        return OrderItemResponse.builder()
                .id(item.getId())
                .bookId(item.getBook().getId())
                .bookTitle(item.getBook().getTitle())
                .imageUrl(item.getBook().getImageUrl())
                .price(item.getPrice())
                .quantity(item.getQuantity())
                .subTotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .build();
    }

}