package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.PublisherRequest;
import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.PublisherResponse;
import com.bootcamp.backend.service.PublisherService;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/publishers")
public class PublisherController {
    private final PublisherService service;

    //GET ALL
    @GetMapping
    public ApiResponse<List<PublisherResponse>> getAll() {
        return ApiResponse.success(service.getAll());
    }

    //GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<PublisherResponse> getById(@Valid @PathVariable Integer id) {
        return ApiResponse.success(service.getById(id));
    }

    //ADD
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ApiResponse<PublisherResponse> create(@Valid @RequestBody PublisherRequest request) {
        return ApiResponse.success(service.create(request));
    }

    //UPDATE
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<PublisherResponse> update(@Valid @PathVariable Integer id, @RequestBody PublisherRequest request) {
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
