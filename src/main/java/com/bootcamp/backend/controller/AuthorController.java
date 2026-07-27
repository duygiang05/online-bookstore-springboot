package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.request.AuthorRequest;
import com.bootcamp.backend.dto.response.AuthorResponse;
import com.bootcamp.backend.service.AuthorService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/authors")
public class AuthorController {
    private final AuthorService service;

    public AuthorController(AuthorService service) {
        this.service = service;
    }
    //GET ALL
    @GetMapping
    public List<AuthorResponse> getAll() {
        return service.getAll();
    }

    //GET BY ID
    @GetMapping("/{id}")
    public AuthorResponse getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    //ADD
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public AuthorResponse create(@RequestBody AuthorRequest request) {
        return service.create(request);
    }

    //UPDATE
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public AuthorResponse update(@PathVariable Integer id, @RequestBody AuthorRequest request) {
        return service.update(id,request);
    }

    //DELETE
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

}
