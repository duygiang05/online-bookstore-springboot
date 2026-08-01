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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@RequiredArgsConstructor
@Service
public class FavoriteService {
    private final FavoriteRepository repository;
    private final FavoriteMapper mapper;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;


    //GET ALL
    public List<FavoriteResponse> getMyFavorite() {
        User user = currentUserService.getCurrentUser();

        return repository.findByUserId(user.getId()).stream().map(mapper::toResponse).toList();
    }

    //DELETE BY ID
    public void delete(Integer id) {
        User user = currentUserService.getCurrentUser();

        Favorite favorite = repository.findById(id)
                        .orElseThrow(()->new AppException(ErrorCode.FAVORITE_NOT_FOUND));
        if(!Objects.equals(favorite.getUser().getId(), user.getId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        repository.deleteById(id);
    }

    //ADD
    public void add(Integer bookId) {
        User user = currentUserService.getCurrentUser();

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
    private boolean checkExists(Integer userId,Integer bookId) {
        return repository.existsByUserIdAndBookId(userId,bookId) ;
    }
}
