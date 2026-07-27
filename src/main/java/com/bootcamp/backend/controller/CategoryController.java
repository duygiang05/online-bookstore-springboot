package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.CategoryRequest;
import com.bootcamp.backend.dto.response.CategoryResponse;
import com.bootcamp.backend.service.CategoryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
public class CategoryController {
    private final CategoryService service;

    public CategoryController(CategoryService service) {
        this.service = service;
    }

    //GET ALL
    @GetMapping
    public List<CategoryResponse> getAll(){
        return service.getAll();
    }

    //GET BY ID
    @GetMapping("/{id}")
    public CategoryResponse getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    //CREATE
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public CategoryResponse create(@RequestBody CategoryRequest request) {
        return service.create(request);
    }

    //UPDATE
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public CategoryResponse update(@PathVariable Integer id, @RequestBody CategoryRequest request) {
        return service.update(id,request);
    }

    //DELETE
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

}
