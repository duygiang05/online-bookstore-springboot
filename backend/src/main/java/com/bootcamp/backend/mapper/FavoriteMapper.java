package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.response.FavoriteResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Favorite;
import org.springframework.stereotype.Component;

@Component
public class FavoriteMapper {
    public FavoriteResponse toResponse(Favorite favorite) {
        Book book = favorite.getBook();
        FavoriteResponse response = new FavoriteResponse();

        response.setId(favorite.getId());
        response.setResponse(new BookMapper().toResponse(book));

        return response;
    }
}
