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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@RequiredArgsConstructor
@Service
public class CartService {
    private final CartItemRepository repository;
    private final CartItemMapper cartItemMapper;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final CurrentUserService currentUserService;


    //CHECK CART EXIST (ELSE CREATE )
    public Cart checkCart() {
        User user = currentUserService.getCurrentUser();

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


    //UPDATE (IN CART TO CART)
    public CartItemResponse update(CartItemRequest request,CartItem cartItem) {

        cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());

        repository.save(cartItem);
        return cartItemMapper.toResponse(cartItem);
    }

    //UPDATE QUANTITY (IN CART)
    @Transactional
    public CartItemResponse updateQuantity(Integer cartItemId, Integer quantity) {
        User user = currentUserService.getCurrentUser();

        CartItem cartItem = repository.findById(cartItemId)
                .orElseThrow(() -> new AppException(ErrorCode.CART_ITEM_NOT_FOUND));

        if (!cartItem.getCart().getUser().getId().equals(user.getId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        if (quantity <= 0) {
            throw new AppException(ErrorCode.INVALID_QUANTITY);
        }

        Book book = cartItem.getBook();

        if (quantity > book.getQuantity()) {
            throw new AppException(ErrorCode.OUT_OF_STOCK);
        }

        cartItem.setQuantity(quantity);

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

        if(cartItem.getQuantity() > book.getQuantity()) {
            throw new AppException(ErrorCode.OUT_OF_STOCK);
        }

        cartItem.setBook(book);
        cartItem.setCart(cart);

        repository.save(cartItem);

        return cartItemMapper.toResponse(cartItem);
    }

    //DELETE
    @Transactional
    public void remove(Integer cartItemId) {
        User user = currentUserService.getCurrentUser();

        CartItem cartItem = repository.findById(cartItemId)
                .orElseThrow(()->new AppException(ErrorCode.CART_ITEM_NOT_FOUND));

        if(!Objects.equals(cartItem.getCart().getUser().getId(), user.getId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        repository.deleteById(cartItemId);
    }
}
