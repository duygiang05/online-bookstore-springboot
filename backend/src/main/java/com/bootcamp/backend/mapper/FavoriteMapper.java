package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.dto.response.FavoriteResponse;
import com.bootcamp.backend.entity.Favorite;
import com.bootcamp.backend.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FavoriteMapper {

    private final BookMapper bookMapper;
    private final BookService bookService;

    public FavoriteResponse toResponse(Favorite favorite) {
        FavoriteResponse response = new FavoriteResponse();
        response.setId(favorite.getId());

        if (favorite.getBook() != null) {
            BookResponse bookResponse = bookMapper.toResponse(favorite.getBook());

            bookService.applyPromotionDetails(favorite.getBook(), bookResponse);

            response.setResponse(bookResponse);
        }
        return response;
    }
}
