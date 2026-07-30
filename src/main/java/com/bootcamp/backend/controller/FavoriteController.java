package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.ApiResponse;
import com.bootcamp.backend.dto.response.FavoriteResponse;
import com.bootcamp.backend.entity.Favorite;
import com.bootcamp.backend.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/favorite")
public class FavoriteController {
    private final FavoriteService service;

    //GET ALL
    @GetMapping()
    public ApiResponse<List<FavoriteResponse>> getMyFavorite() {
        return ApiResponse.success(service.getMyFavorite());
    }

    //DELETE BY ID
    @DeleteMapping("/delete")
    public ApiResponse<Void> delete(@RequestParam("id") Integer favoriteId) {
        service.delete(favoriteId);
        return ApiResponse.success();
    }
    //ADD
    @PostMapping("/add")
    public ApiResponse<Void> add(@RequestParam("id") Integer bookId) {
        service.add(bookId);
        return ApiResponse.success();
    }
}
