package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.AuthorRequest;
import com.bootcamp.backend.dto.response.AuthorResponse;
import com.bootcamp.backend.entity.Author;
import org.springframework.stereotype.Component;

@Component
public class AuthorMapper {
    public AuthorResponse toResponse(Author author) {
        AuthorResponse response = new AuthorResponse();

        response.setBio(author.getBio());
        response.setName(author.getName());
        response.setId(author.getId());

        return response;
    }

    public Author toEntity(AuthorRequest request) {
        Author author = new Author();

        author.setBio(request.getBio());
        author.setName(request.getName());

        return author;
    }
}
