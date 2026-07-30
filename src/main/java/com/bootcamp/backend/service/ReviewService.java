package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.ReviewRequest;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.dto.response.ReviewResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Review;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.BookMapper;
import com.bootcamp.backend.mapper.ReviewMapper;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.ReviewRepository;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.SecurityUtil;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {
    private final ReviewRepository repository;
    private final ReviewMapper mapper;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;

    public ReviewService(ReviewRepository repository, ReviewMapper mapper, UserRepository userRepository, BookRepository bookRepository) {
        this.repository = repository;
        this.mapper = mapper;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
    }

    //GET ALL BY BOOK ID
    public List<ReviewResponse> getAllByBookId(Integer bookId) {
        return repository.findByBookId(bookId).stream().map(mapper::toResponse).toList();
    }

    //CREATE
    public ReviewResponse create(ReviewRequest request) {
        Review review = mapper.toEntity(request);

        String username = SecurityUtil.getCurrentUsername();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        review.setUser(user);

        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(()->new AppException(ErrorCode.BOOK_NOT_FOUND));
        review.setBook(book);

        if (repository.existsByUserAndBook(user, book)) {
            throw new AppException(ErrorCode.REVIEW_ALREADY_EXISTS);
        }

        repository.save(review);

        return mapper.toResponse(review);
    }
}
