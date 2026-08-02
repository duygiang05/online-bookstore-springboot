package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CartItemRepository extends JpaRepository<CartItem,Integer> {
    List<CartItem> findByCartId(Integer id) ;

    boolean existsByCartIdAndBookId(Integer cartId, Integer bookId);

    CartItem findByCartIdAndBookId(Integer cartId, Integer bookId);

}
