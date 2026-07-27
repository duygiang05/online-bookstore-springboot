package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.service.BookService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/books")
public class BookController {


    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    // CREATE
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public BookResponse create(@Valid  @RequestBody BookRequest request){
        return service.create(request);
    }

    //GET ALL
    @GetMapping
    public Page<BookResponse> getAll(@RequestParam(defaultValue="0") int page,
                                     @RequestParam(defaultValue="10") int size,
                                     @RequestParam(defaultValue="id") String sortBy,
                                     @RequestParam(defaultValue="asc") String direction){

        return service.getAll(page, size, sortBy, direction);
    }

    //GET BY ID
    @GetMapping("/{id}")
    public BookResponse getById(@PathVariable Integer id){
        return service.getById(id);
    }

    //UPDATE
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public BookResponse update(@PathVariable Integer id,@Valid @RequestBody BookRequest request){
        return service.update(id, request);
    }

    //DELETE BY ID
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id){
        service.delete(id);
    }

    //SEARCH
    @GetMapping("/search")
    public Page<BookResponse> search(@RequestParam String keyword,
                                     @RequestParam(defaultValue="0") int page,
                                     @RequestParam(defaultValue="10") int size){

        return service.search(keyword, page, size);
    }
    //UPLOAD IMAGE
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/image")
    public BookResponse uploadImage(@PathVariable Integer id , @RequestParam MultipartFile image) throws IOException {
        return service.uploadImage(id,image);
    }
}