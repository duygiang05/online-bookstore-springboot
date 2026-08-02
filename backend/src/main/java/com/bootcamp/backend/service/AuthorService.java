package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.AuthorRequest;
import com.bootcamp.backend.dto.response.AuthorResponse;
import com.bootcamp.backend.entity.Author;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.AuthorMapper;
import com.bootcamp.backend.repository.AuthorRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthorService {
    private final AuthorRepository repository;

    private final AuthorMapper mapper;

    public AuthorService (AuthorRepository repository,
                          AuthorMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }
    //GET ALL
    public List<AuthorResponse> getAll() {
        return repository.findAll().stream().map(mapper::toResponse).toList();
    }

    //GET BY ID
    public AuthorResponse getById(Integer id) {
        Author author = repository.findById(id)
                .orElseThrow(()-> new AppException(ErrorCode.AUTHOR_NOT_FOUND));

        return mapper.toResponse(author);
    }

    //CREATE
    public AuthorResponse create(AuthorRequest request) {
        Author author = mapper.toEntity(request);

        repository.save(author);

        return mapper.toResponse(author);
    }

    //DELETE BY ID
    public void delete(Integer id) {
        repository.deleteById(id);
    }

    //UPDATE
    public AuthorResponse update(Integer id , AuthorRequest request) {
        Author author = repository.findById(id)
                .orElseThrow(()-> new AppException(ErrorCode.AUTHOR_NOT_FOUND));

        author.setBio(request.getBio());
        author.setName(request.getName());

        repository.save(author);

        return mapper.toResponse(author);
    }
}
