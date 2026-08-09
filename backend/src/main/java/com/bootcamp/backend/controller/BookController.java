package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.BookStatus;
import com.bootcamp.backend.service.BookService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;

@RequiredArgsConstructor
@RestController
@RequestMapping("/books")
public class BookController {


    private final BookService service;

    // CREATE
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BookResponse> create(@Valid  @RequestBody BookRequest request){
        return ApiResponse.success(service.create(request));
    }

    //GET ALL
    @GetMapping
    public ApiResponse<Page<BookResponse>> getAll(
            @Valid
            @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="10") int size,
            @RequestParam(defaultValue="id") String sortBy, 
            @RequestParam(defaultValue="asc") String direction){

        return ApiResponse.success(service.getAll(page, size, sortBy, direction));
    }

    //GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<BookResponse> getById(@PathVariable Integer id){
        return ApiResponse.success(service.getById(id));
    }

    //UPDATE
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BookResponse> update(@PathVariable Integer id,@Valid @RequestBody BookRequest request){
        return ApiResponse.success(service.update(id, request));
    }

    //DELETE BY ID
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@Valid @PathVariable Integer id){
        service.delete(id);
        return ApiResponse.success();
    }

    //SEARCH
    @GetMapping("/search")
    public ApiResponse<Page<BookResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer authorId,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer publisherId,
            @RequestParam(required = false) BookStatus status,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ApiResponse.success(
                service.search(keyword, authorId, categoryId, publisherId, status, minPrice, maxPrice, sortBy, sortDirection, page, size));
    }

    //UPLOAD IMAGE
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/image")
    public ApiResponse<BookResponse> uploadImage(
            @Valid
            @PathVariable Integer id ,
            @RequestParam("image") MultipartFile image) throws IOException {
        return ApiResponse.success(service.uploadImage(id,image));
    }
}