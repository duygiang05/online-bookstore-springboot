package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review,Integer> {
    List<Review> findByBookId(Integer bookId);

    Integer book(Book book);
}
