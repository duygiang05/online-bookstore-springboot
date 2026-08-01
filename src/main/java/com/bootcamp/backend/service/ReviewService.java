package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.ReviewRequest;
import com.bootcamp.backend.dto.response.RegisterResponse;
import com.bootcamp.backend.dto.response.ReviewListResponse;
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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
public class ReviewService {
    private final ReviewRepository repository;
    private final ReviewMapper mapper;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final CurrentUserService currentUserService;


    //GET ALL BY BOOK ID
    public ReviewListResponse getAllByBookId(Integer bookId) {

        List<ReviewResponse> responses = repository
                .findByBookId(bookId)
                .stream()
                .map(mapper::toResponse)
                .toList();

        double average = responses
                .stream()
                .mapToInt(ReviewResponse::getRating)
                .average()
                .orElse(0.0);

        average = Math.round(average * 10.0) / 10.0;

        return new ReviewListResponse(
                average,
                responses.size(),
                responses
        );
    }

    //CREATE
    public ReviewResponse create(ReviewRequest request) {
        Review review = mapper.toEntity(request);

        User user = currentUserService.getCurrentUser();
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
