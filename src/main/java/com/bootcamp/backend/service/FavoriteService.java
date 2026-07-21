package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.response.FavoriteResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Favorite;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.mapper.FavoriteMapper;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.FavoriteRepository;
import com.bootcamp.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FavoriteService {
    private final FavoriteRepository repository;
    private final FavoriteMapper mapper;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public FavoriteService (FavoriteRepository repository, FavoriteMapper mapper, BookRepository bookRepository, UserRepository userRepository){
        this.repository = repository;
        this.mapper = mapper;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    //GET ALL
    public List<FavoriteResponse> getByUserId(Integer userId) {
        return repository.findByUserId(userId).stream().map(mapper::toResponse).toList();
    }

    //DELETE BY ID
    public void delete(Integer id) {
        repository.deleteById(id);
    }

    //ADD
    public void add(Integer userId, Integer bookId) {
        if(checkExists(userId,bookId)) {
            throw new RuntimeException("DA TON TAI");
        }

        Favorite favorite = new Favorite();
        Book book = bookRepository.findById(bookId).orElseThrow(()->new RuntimeException("Book not found"));
        User user = userRepository.findById(userId).orElseThrow(()->new RuntimeException("User not found"));

        favorite.setBook(book);
        favorite.setUser(user);

        repository.save(favorite);
    }

    //CHECK EXISTS
    boolean checkExists(Integer userId,Integer bookId) {
        return repository.existsByUserIdAndBookId(userId,bookId) ;
    }
}
