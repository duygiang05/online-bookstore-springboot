package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.ReviewRequest;
import com.bootcamp.backend.dto.response.ReviewResponse;
import com.bootcamp.backend.service.ReviewService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reviews")
public class ReviewController {
    private final ReviewService service ;
    public ReviewController (ReviewService service) {
        this.service= service;
    }

    //GET ALL BY BOOK ID
    @GetMapping("/{bookId}")
    public List<ReviewResponse> getAllByBookId(@PathVariable Integer bookId){
        return service.getAllByBookId(bookId);
    }

    //CREATE
    @PostMapping
    public ReviewResponse create(@RequestBody ReviewRequest request) {
        return service.create(request);
    }
}
