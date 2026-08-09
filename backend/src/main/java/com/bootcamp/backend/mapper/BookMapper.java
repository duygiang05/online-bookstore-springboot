package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.Book;
import org.springframework.stereotype.Component;

@Component
public class BookMapper {
    public BookResponse toResponse(Book book) {
        BookResponse response = new BookResponse();

        //--BASIC INFO
        response.setId(book.getId());
        response.setIsbn(book.getIsbn());
        response.setTitle(book.getTitle());
        response.setDescription(book.getDescription());
        response.setImageUrl(book.getImageUrl());

        //--STOCK
        response.setStock(book.getStock());
        response.setSold(book.getSold());

        //--DETAIL INFO
        response.setPublishYear(book.getPublishYear());
        response.setPageCount(book.getPageCount());
        response.setTranslator("_");
        response.setLanguage(book.getLanguage());
        response.setCoverType(book.getCoverType());
        response.setWeight(book.getWeight());
        response.setDimension(book.getDimension());
        response.setBestSeller(book.getBestSeller());
        response.setStatus(book.getStatus());

        //--Author
        response.setAuthorId(book.getAuthor().getId());
        response.setAuthorName(book.getAuthor().getName());

        //--Category
        response.setCategoryId(book.getCategory().getId());
        response.setCategoryName(book.getCategory().getName());

        //--Publisher
        response.setPublisherId(book.getPublisher().getId());
        response.setPublisherName(book.getPublisher().getName());

        //--Price
        response.setOriginalPrice(book.getOriginalPrice());

        return response;
    }

    public Book toEntity(BookRequest request) {
        Book book = new Book();

        //--BASIC INFO
        book.setTitle(request.getTitle());
        book.setDescription(request.getDescription());
        book.setIsbn(request.getIsbn());

        //--DETAIL INFO
        book.setPublishYear(book.getPublishYear());
        book.setPageCount(book.getPageCount());
        book.setTranslator(book.getTranslator());
        book.setLanguage(book.getLanguage());
        book.setCoverType(book.getCoverType());
        book.setWeight(book.getWeight());
        book.setDimension(book.getDimension());

        //--STOCK
        book.setStock(book.getStock());

        //--PRICE
        book.setOriginalPrice(request.getOriginalPrice());

        return book;
    }
}