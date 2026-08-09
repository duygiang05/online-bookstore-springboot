package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.CartItem;
import com.bootcamp.backend.service.BookService; // Import BookService
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CartItemMapper {

    private final BookService bookService;
    private final BookMapper bookMapper;

    public CartItemResponse toResponse(CartItem cartItem) {
        CartItemResponse response = new CartItemResponse();

        response.setId(cartItem.getId());
        response.setQuantity(cartItem.getQuantity());

        if (cartItem.getBook() != null) {
            BookResponse bookResponse = bookMapper.toResponse(cartItem.getBook());
            bookService.applyPromotionDetails(cartItem.getBook(), bookResponse);

            response.setResponse(bookResponse);
        }

        return response;
    }

    public CartItem toEntity(CartItemRequest request) {
        CartItem cartItem = new CartItem();
        cartItem.setQuantity(request.getQuantity());
        return cartItem;
    }
}