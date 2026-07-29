package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Cart;
import com.bootcamp.backend.entity.CartItem;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.mapper.CartItemMapper;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.CartItemRepository;
import com.bootcamp.backend.repository.CartRepository;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.SecurityUtil;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartService {
    private final CartItemRepository repository;
    private final CartItemMapper cartItemMapper;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;

    public CartService(CartItemRepository repository, CartItemMapper cartItemMapper, BookRepository bookRepository, UserRepository userRepository, CartRepository cartRepository) {
        this.repository = repository;
        this.cartItemMapper = cartItemMapper;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
    }

    //GET ALL BY CART ID
    public Cart checkCart() {
        String userName = SecurityUtil.getCurrentUsername();
        User user = userRepository.findByUsername(userName)
                .orElseThrow(()->new RuntimeException("User not found"));

        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });
    }

    public List<CartItemResponse> getCart() {
        Cart cart = checkCart();
        return repository.findByCartId(cart.getId()).stream().map(cartItemMapper::toResponse).toList();
    }

    //ADD TO CART
    public CartItemResponse addToCart(CartItemRequest request) {

        Cart cart = checkCart();

        if(repository.existsByCartIdAndBookId(cart.getId(), request.getBookId())){
            throw  new RuntimeException("DA TON TAI");
        }

        CartItem cartItem = cartItemMapper.toEntity(request);

        Book book = bookRepository.findById(request.getBookId()).orElseThrow(()->new RuntimeException("Book not found"));
        cartItem.setBook(book);

        cartItem.setCart(cart);

        repository.save(cartItem);

        return cartItemMapper.toResponse(cartItem);
    }
    //DELETE
    public void remove(Integer cartItemId) {
        repository.deleteById(cartItemId);
    }
}
