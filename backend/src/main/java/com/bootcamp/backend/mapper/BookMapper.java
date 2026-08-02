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
        response.setDescription(book.getDescription());

        if (book.getCategory() != null) {
            response.setCategoryName(book.getCategory().getName());
            response.setCategoryId(book.getCategory().getId());
        } else {
            response.setCategoryName("—");
        }

        if (book.getAuthor() != null) {
            response.setAuthorName(book.getAuthor().getName());
            response.setAuthorId(book.getAuthor().getId());
        } else {
            response.setAuthorName("—");
        }

        return response;
    }

    public Book toEntity(BookRequest request){
        Book book = new Book();

        book.setTitle(request.getTitle());
        book.setPrice(request.getPrice());
        book.setQuantity(request.getQuantity());
        book.setDescription(request.getDescription());

        return book;
    }

}
