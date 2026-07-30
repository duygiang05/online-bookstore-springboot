package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CartItemRequest;
import com.bootcamp.backend.dto.response.CartItemResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Cart;
import com.bootcamp.backend.entity.CartItem;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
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

    //CHECK CART EXIST (ELSE CREATE )
    public Cart checkCart() {
        String userName = SecurityUtil.getCurrentUsername();
        User user = userRepository.findByUsername(userName)
                .orElseThrow(()->new AppException(ErrorCode.USER_NOT_FOUND));

        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });
    }

    //GET ALL CART_ITEM
    public List<CartItemResponse> getCart() {
        Cart cart = checkCart();
        return repository.findByCartId(cart.getId()).stream().map(cartItemMapper::toResponse).toList();
    }


    //UPDATE
    public CartItemResponse update(CartItemRequest request,CartItem cartItem) {

        cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());

        repository.save(cartItem);
        return cartItemMapper.toResponse(cartItem);
    }

    //ADD TO CART
    public CartItemResponse addToCart(CartItemRequest request) {

        Cart cart = checkCart();

        if(repository.existsByCartIdAndBookId(cart.getId(), request.getBookId())){
            CartItem cartItem = repository.findByCartIdAndBookId(cart.getId(), request.getBookId());
            return update(request,cartItem);
        }

        CartItem cartItem = cartItemMapper.toEntity(request);

        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(()->new AppException(ErrorCode.BOOK_NOT_FOUND));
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
