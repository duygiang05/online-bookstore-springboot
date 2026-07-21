package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FavoriteRepository extends JpaRepository<Favorite,Integer> {
    List<Favorite> findByUserId(Integer userId);

    Favorite findByUserIdAndBookId(Integer userId, Integer bookId);

    boolean existsByUserIdAndBookId(Integer userId, Integer bookId);
}
