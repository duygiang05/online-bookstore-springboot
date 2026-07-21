package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Cart;
import com.bootcamp.backend.entity.CartItem;
import com.bootcamp.backend.mapper.CartItemMapper;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.CartItemRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartService {
    private final CartItemRepository repository;
    private final CartItemMapper cartItemMapper;
    private final BookRepository bookRepository;

    public CartService(CartItemRepository repository, CartItemMapper cartItemMapper, BookRepository bookRepository) {
        this.repository = repository;
        this.cartItemMapper = cartItemMapper;
        this.bookRepository = bookRepository;
    }

    //GET ALL BY CART ID
    public List<CartItemResponse> getByCartId(Integer id) {
        return repository.findByCartId(id).stream().map(cartItemMapper::toResponse).toList();
    }

    //CREATE
    public CartItemResponse create(CartItemRequest request) {
        if(repository.existsByCartIdAndBookId(request.getCartId(), request.getBookId())){
            throw  new RuntimeException("DA TON TAI");
        }
        CartItem cartItem = cartItemMapper.toEntity(request);

        Book book = bookRepository.findById(request.getBookId()).orElseThrow(()->new RuntimeException("Book not found"));
        cartItem.setBook(book);

        Cart cart = new Cart(); cart.setId(request.getCartId());
        cartItem.setCart(cart);

        repository.save(cartItem);

        return cartItemMapper.toResponse(cartItem);
    }
    //DELETE
    public void remove(Integer id) {
        repository.deleteById(id);
    }
}
