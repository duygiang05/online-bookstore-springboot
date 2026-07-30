package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.ReviewRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.ReviewResponse;
import com.bootcamp.backend.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/reviews")
public class ReviewController {
    private final ReviewService service ;

    //GET ALL BY BOOK ID
    @GetMapping("/{bookId}")
    public ApiResponse<List<ReviewResponse>> getAllByBookId(@PathVariable Integer bookId){
        return ApiResponse.success(service.getAllByBookId(bookId));
    }

    //CREATE
    @PostMapping
    public ApiResponse<ReviewResponse> create(@RequestBody ReviewRequest request) {
        return ApiResponse.success(service.create(request));
    }
}
