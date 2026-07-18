package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BookRepository extends JpaRepository<Book,Integer> {
    Page<Book> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);
}
