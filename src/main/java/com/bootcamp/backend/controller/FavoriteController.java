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
    @GetMapping("/{id}")
    public List<FavoriteResponse> getByUserId(@PathVariable Integer id) {
        return service.getByUserId(id);
    }

    //DELETE BY ID
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
    //ADD
    @PostMapping("/{userId}/{bookId}")
    public void add(@PathVariable Integer userId,@PathVariable Integer bookId) {
        service.add(userId,bookId);
    }
}
