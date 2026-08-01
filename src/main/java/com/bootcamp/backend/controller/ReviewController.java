package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.ReviewRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.ReviewListResponse;
import com.bootcamp.backend.dto.response.ReviewResponse;
import com.bootcamp.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/reviews")
public class ReviewController {
    private final ReviewService service ;

    //GET ALL BY BOOK ID
    @GetMapping("/{bookId}")
    public ApiResponse<ReviewListResponse> getAllByBookId(@Valid @PathVariable Integer bookId) {

        return ApiResponse.success(service.getAllByBookId(bookId));
    }

    //CREATE
    @PostMapping
    public ApiResponse<ReviewResponse> create(@Valid @RequestBody ReviewRequest request) {
        return ApiResponse.success(service.create(request));
    }
}
