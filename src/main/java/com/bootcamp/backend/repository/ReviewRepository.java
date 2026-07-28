package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Review;
import com.bootcamp.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review,Integer> {
    List<Review> findByBookId(Integer bookId);

    boolean existsByUserAndBook(User user, Book book);

    Integer book(Book book);
}
