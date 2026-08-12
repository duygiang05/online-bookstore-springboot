package com.bootcamp.backend.repository;

import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.BookStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<Book, Integer> {

    @Query("SELECT b FROM Book b WHERE " +
            "(:keyword IS NULL OR " +
            "   LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(b.author.name) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:authorId IS NULL OR b.author.id = :authorId) AND " +
            "(:categoryId IS NULL OR b.category.id = :categoryId) AND " +
            "(:publisherId IS NULL OR b.publisher.id = :publisherId) AND " +
            "(:status IS NULL OR b.status = :status) AND " +
            "(:minPrice IS NULL OR b.currentPrice >= :minPrice) AND " +
            "(:maxPrice IS NULL OR b.currentPrice <= :maxPrice)")
    Page<Book> searchBooks(
            @Param("keyword") String keyword,
            @Param("authorId") Integer authorId,
            @Param("categoryId") Integer categoryId,
            @Param("publisherId") Integer publisherId,
            @Param("status") BookStatus status,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable pageable
    );

    List<Book> findByCategoryId(Integer id);

    List<Book> findByPromotionId(Integer id);
}