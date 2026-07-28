package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.Author;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Category;
import com.bootcamp.backend.exception.BookNotFoundException;
import com.bootcamp.backend.mapper.BookMapper;
import com.bootcamp.backend.repository.AuthorRepository;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.CategoryRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Service
public class BookService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private AuthorRepository authorRepository;

    @Autowired
    private BookMapper mapper;

    // CREATE
    public BookResponse create(BookRequest request){
        Book book = mapper.toEntity(request);
        return getBookResponse(request, book);
    }

    // GET ALL
    public Page<BookResponse> getAll(int page, int size, String sortBy, String direction){
        Sort sort = direction.equalsIgnoreCase("desc") ?
                        Sort.by(sortBy).descending() :
                        Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return bookRepository.findAll(pageable).map(mapper::toResponse);
    }

    // GET BY ID
    public BookResponse getById(Integer id){
        Book book = bookRepository.findById(id).orElseThrow(() ->
                new BookNotFoundException("Book not found"));
        return mapper.toResponse(book);
    }

    // DELETE
    public void delete(Integer id){
        bookRepository.deleteById(id);
    }

    // UPDATE
    public BookResponse update(Integer id, BookRequest request){
        Book book = bookRepository.findById(id).orElseThrow(() ->
                new BookNotFoundException("Book not found"));
        book.setTitle(request.getTitle());
        book.setPrice(request.getPrice());
        book.setQuantity(request.getQuantity());

        return getBookResponse(request, book);
    }

    private BookResponse getBookResponse(BookRequest request, Book book) {
        Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow();
        Author author = authorRepository.findById(request.getAuthorId()).orElseThrow();
        book.setCategory(category);
        book.setAuthor(author);

        bookRepository.save(book);

        return mapper.toResponse(book);
    }

    // SEARCH
    public Page<BookResponse> search(String keyword, int page, int size){

        Pageable pageable = PageRequest.of(page,size);

        return bookRepository.findByTitleContainingIgnoreCase(keyword, pageable).map(mapper::toResponse);
    }

    //UPLOAD IMAGE
    public BookResponse uploadImage(Integer id, MultipartFile image) throws IOException {
        Book book = bookRepository.findById(id).orElseThrow(()->new BookNotFoundException("Book not found"));

        if(image.isEmpty()) {
            throw new RuntimeException("Image not found");
        }

        String fileName = UUID.randomUUID() + "_" + image.getOriginalFilename();
        String uploadDir = "uploads/";

        File dir = new File(uploadDir);
        if(!dir.exists()){
            dir.mkdirs();
        }
        File file = new File(dir.getAbsolutePath(), fileName);

        image.transferTo(file);
        book.setImageUrl("uploads/" + fileName);

        bookRepository.save(book);

        return mapper.toResponse(book);
    }
}
