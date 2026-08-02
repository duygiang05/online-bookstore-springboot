package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.ReviewRequest;
import com.bootcamp.backend.dto.response.ReviewResponse;
import com.bootcamp.backend.entity.Review;
import org.springframework.stereotype.Component;

@Component
public class ReviewMapper {
    public ReviewResponse toResponse(Review review) {
        ReviewResponse response = new ReviewResponse();

        response.setId(review.getId());
        response.setComment(review.getComment());
        response.setRating(review.getRating());
        response.setUsername(review.getUser().getUsername());
        response.setCreatedAt(review.getCreatedAt());

        return response;
    }

    public Review toEntity(ReviewRequest request) {
        Review review = new Review();

        review.setComment(request.getComment());
        review.setRating(request.getRating());

        return review;
    }
}
