package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.response.FavoriteResponse;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Favorite;
import com.bootcamp.backend.entity.User;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.FavoriteMapper;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.FavoriteRepository;
import com.bootcamp.backend.repository.UserRepository;
import com.bootcamp.backend.security.SecurityUtil;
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
    public List<FavoriteResponse> getMyFavorite() {
        String userName = SecurityUtil.getCurrentUsername();
        User user = userRepository.findByUsername(userName)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        return repository.findByUserId(user.getId()).stream().map(mapper::toResponse).toList();
    }

    //DELETE BY ID
    public void delete(Integer id) {
        repository.deleteById(id);
    }

    //ADD
    public void add(Integer bookId) {
        String userName = SecurityUtil.getCurrentUsername();
        User user = userRepository.findByUsername(userName)
                .orElseThrow(()->new AppException(ErrorCode.USER_NOT_FOUND));

        if(checkExists(user.getId(),bookId)) {
            throw new AppException(ErrorCode.FAVORITE_ALREADY_EXISTS);
        }

        Favorite favorite = new Favorite();
        Book book = bookRepository.findById(bookId)
                .orElseThrow(()->new AppException(ErrorCode.BOOK_NOT_FOUND));

        favorite.setBook(book);
        favorite.setUser(user);

        repository.save(favorite);
    }

    //CHECK EXISTS
    boolean checkExists(Integer userId,Integer bookId) {
        return repository.existsByUserIdAndBookId(userId,bookId) ;
    }
}
