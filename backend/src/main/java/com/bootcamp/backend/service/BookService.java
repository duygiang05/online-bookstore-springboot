package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.Author;
import com.bootcamp.backend.entity.Book;
import com.bootcamp.backend.entity.Category;
import com.bootcamp.backend.entity.Publisher;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.BookMapper;
import com.bootcamp.backend.repository.AuthorRepository;
import com.bootcamp.backend.repository.BookRepository;
import com.bootcamp.backend.repository.CategoryRepository;

import com.bootcamp.backend.repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final BookMapper mapper;
    private final PublisherRepository publisherRepository;

    private BookResponse getBookResponse(BookRequest request, Book book) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() ->new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        Author author = authorRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new AppException(ErrorCode.AUTHOR_NOT_FOUND));

        Publisher publisher = publisherRepository.findById(request.getPublisher_id())
                        .orElseThrow(() -> new AppException(ErrorCode.PUBLISHER_NOT_FOUND));

        book.setCategory(category);
        book.setAuthor(author);
        book.setPublisher(publisher);

        bookRepository.save(book);

        return mapper.toResponse(book);
    }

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
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BOOK_NOT_FOUND));

        return mapper.toResponse(book);
    }

    // DELETE
    public void delete(Integer id){
        bookRepository.deleteById(id);
    }

    // UPDATE
    public BookResponse update(Integer id, BookRequest request){
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BOOK_NOT_FOUND));

        //--BASIC INFO
        book.setTitle(request.getTitle());
        book.setDescription(request.getDescription());
        book.setIsbn(request.getIsbn());

        //--DETAIL INFO
        book.setPublishYear(book.getPublishYear());
        book.setPageCount(book.getPageCount());
        book.setTranslator(book.getTranslator());
        book.setLanguage(book.getLanguage());
        book.setCoverType(book.getCoverType());
        book.setWeight(book.getWeight());
        book.setDimension(book.getDimension());

        //--STOCK
        book.setStock(book.getStock());

        //--PRICE
        book.setOriginalPrice(request.getOriginalPrice());

        return getBookResponse(request, book);
    }

    // SEARCH
    public Page<BookResponse> search(
            String keyword,
            Integer authorId,
            Integer categoryId,
            Integer publisherId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String sortBy,
            String sortDirection,
            int page,
            int size) {

        // 1. Kiểm tra trường sắp xếp (mặc định theo "id")
        String actualSortBy = (sortBy != null && !sortBy.isBlank()) ? sortBy : "id";

        // 2. Kiểm tra hướng sắp xếp (mặc định giảm dần "desc")
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDirection)
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;

        // 3. Ghép Phân trang + Sắp xếp
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, actualSortBy));

        // 4. Xử lý chuỗi rỗng của keyword thành null
        String cleanKeyword = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;

        // 5. Gọi Repository
        return bookRepository.searchBooks(cleanKeyword, authorId, categoryId, publisherId, minPrice, maxPrice, pageable)
                .map(mapper::toResponse);
    }

    //UPLOAD IMAGE
    public BookResponse uploadImage(Integer id, MultipartFile image) throws IOException {
        Book book = bookRepository.findById(id).orElseThrow(()-> new AppException(ErrorCode.BOOK_NOT_FOUND));

        if(image.isEmpty()) {
            throw new AppException(ErrorCode.IMAGE_NOT_FOUND);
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
