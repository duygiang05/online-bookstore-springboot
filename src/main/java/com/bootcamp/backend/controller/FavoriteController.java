package com.bootcamp.backend.controller;

import com.bootcamp.backend.dto.response.FavoriteResponse;
import com.bootcamp.backend.entity.Favorite;
import com.bootcamp.backend.service.FavoriteService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/favorite")
public class FavoriteController {
    private final FavoriteService service;

    public FavoriteController(FavoriteService service) {
        this.service = service;
    }

    //GET ALL
    @GetMapping()
    public List<FavoriteResponse> getMyFavorite() {
        return service.getMyFavorite();
    }

    //DELETE BY ID
    @DeleteMapping("/delete")
    public void delete(@RequestParam("id") Integer favoriteId) {
        service.delete(favoriteId);
    }
    //ADD
    @PostMapping("/add")
    public void add(@RequestParam("id") Integer bookId) {
        service.add(bookId);
    }
}
