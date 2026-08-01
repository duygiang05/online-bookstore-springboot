package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CategoryRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.CategoryResponse;
import com.bootcamp.backend.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/categories")
public class CategoryController {
    private final CategoryService service;

    //GET ALL
    @GetMapping
    public ApiResponse<List<CategoryResponse>> getAll(){
        return ApiResponse.success(service.getAll());
    }

    //GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<CategoryResponse> getById(@Valid @PathVariable Integer id) {
        return ApiResponse.success(service.getById(id));
    }

    //CREATE
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CategoryResponse> create(@Valid @RequestBody CategoryRequest request) {
        return ApiResponse.success(service.create(request));
    }

    //UPDATE
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<CategoryResponse> update(@Valid @PathVariable Integer id, @Valid @RequestBody CategoryRequest request) {
        return ApiResponse.success(service.update(id,request));
    }

    //DELETE
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@Valid @PathVariable Integer id) {
        service.delete(id);
        return ApiResponse.success();
    }

}
