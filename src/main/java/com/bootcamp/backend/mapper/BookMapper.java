package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.Book;
import org.springframework.stereotype.Component;

@Component
public class BookMapper {
    public BookResponse toResponse(Book book){
        BookResponse response = new BookResponse();

        response.setId(book.getId());
        response.setTitle(book.getTitle());
        response.setPrice(book.getPrice());
        response.setQuantity(book.getQuantity());
        response.setImageUrl(book.getImageUrl());

        response.setCategoryName(book.getCategory().getName());

        response.setAuthorName(book.getAuthor().getName());

        return response;
    }

    public Book toEntity(BookRequest request){
        Book book = new Book();

        book.setTitle(request.getTitle());
        book.setPrice(request.getPrice());
        book.setQuantity(request.getQuantity());

        return book;
    }

}
