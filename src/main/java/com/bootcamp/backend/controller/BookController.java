package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.service.BookService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/books")
public class BookController {

    @Autowired
    private BookService service;

    @PostMapping
    public BookResponse create(@Valid  @RequestBody BookRequest request){
        return service.create(request);
    }

    @GetMapping
    public Page<BookResponse> getAll(@RequestParam(defaultValue="0") int page,
                                     @RequestParam(defaultValue="10") int size,
                                     @RequestParam(defaultValue="id") String sortBy,
                                     @RequestParam(defaultValue="asc") String direction){

        return service.getAll(page, size, sortBy, direction);
    }

    @GetMapping("/{id}")
    public BookResponse getById(@PathVariable Integer id){
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public BookResponse update(@PathVariable Integer id,@Valid @RequestBody BookRequest request){
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id){
        service.delete(id);
    }
    @GetMapping("/search")
    public Page<BookResponse> search(@RequestParam String keyword,
                                     @RequestParam(defaultValue="0") int page,
                                     @RequestParam(defaultValue="10") int size){

        return service.search(keyword, page, size);
    }
}