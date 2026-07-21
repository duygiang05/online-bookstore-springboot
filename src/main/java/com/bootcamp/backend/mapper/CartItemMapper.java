package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.CartItem;
import org.springframework.stereotype.Component;

@Component
public class CartItemMapper {


    public CartItemResponse toResponse(CartItem cartItem ) {
        CartItemResponse response = new CartItemResponse();

        response.setResponse(new BookMapper().toResponse(cartItem.getBook()));

        return response;
    }

    public CartItem toEntity(CartItemRequest request) {
        CartItem cartItem = new CartItem();

        cartItem.setQuantity(request.getQuantity());

        return cartItem;
    }
}
