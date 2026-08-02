package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.CategoryRequest;
import com.bootcamp.backend.dto.response.CategoryResponse;
import com.bootcamp.backend.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {
    public CategoryResponse toResponse(Category category) {
        CategoryResponse response = new CategoryResponse();

        response.setName(category.getName());
        response.setId(category.getId());

        return response;
    }

    public Category toEntity(CategoryRequest request) {
        Category category = new Category();

        category.setName(request.getName());

        return category;
    }
}
