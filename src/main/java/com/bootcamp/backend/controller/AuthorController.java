package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.AuthorRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.AuthorResponse;
import com.bootcamp.backend.service.AuthorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/authors")
public class AuthorController {
    private final AuthorService service;

    //GET ALL
    @GetMapping
    public ApiResponse<List<AuthorResponse>> getAll() {
        return ApiResponse.success(service.getAll());
    }

    //GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<AuthorResponse> getById(@Valid @PathVariable Integer id) {
        return ApiResponse.success(service.getById(id));
    }

    //ADD
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ApiResponse<AuthorResponse> create(@Valid @RequestBody AuthorRequest request) {
        return ApiResponse.success(service.create(request));
    }

    //UPDATE
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<AuthorResponse> update(@Valid @PathVariable Integer id, @RequestBody AuthorRequest request) {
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
