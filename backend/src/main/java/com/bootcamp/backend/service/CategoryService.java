package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.CategoryRequest;
import com.bootcamp.backend.dto.response.CategoryResponse;
import com.bootcamp.backend.entity.Category;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.CategoryMapper;
import com.bootcamp.backend.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {
    private final CategoryRepository repository;
    private final CategoryMapper mapper;

    public CategoryService(CategoryRepository repository,
                           CategoryMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    //GET ALL
    public List<CategoryResponse> getAll() {
        return repository.findAll().stream().map(mapper::toResponse).toList();
    }

    // GET BY ID
    public CategoryResponse getById(Integer id) {
        Category category = repository.findById(id)
                .orElseThrow(()-> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        return mapper.toResponse(category);
    }

    // CREATE
    public CategoryResponse create(CategoryRequest request) {
        Category category = mapper.toEntity(request);

        repository.save(category);

        return mapper.toResponse(category);
    }

    //UPDATE
    public CategoryResponse update(Integer id, CategoryRequest request) {
        Category category = repository.findById(id)
                .orElseThrow(()-> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        category.setName(request.getName());

        repository.save(category);
        return mapper.toResponse(category);
    }

    //DELETE BY ID
    public void delete(Integer id) {
        Category category = repository.findById(id)
                .orElseThrow(()-> new AppException(ErrorCode.CATEGORY_NOT_FOUND));
        repository.deleteById(id);
    }
}
