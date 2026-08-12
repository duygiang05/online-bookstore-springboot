package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.BookRequest;
import com.bootcamp.backend.dto.response.BookResponse;
import com.bootcamp.backend.entity.*;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.BookMapper;
import com.bootcamp.backend.repository.*;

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
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final BookMapper mapper;
    private final PublisherRepository publisherRepository;
    private final PromotionRepository promotionRepository;

    //map author, category, publisher
    private BookResponse getBookResponse(BookRequest request, Book book) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() ->new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        Author author = authorRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new AppException(ErrorCode.AUTHOR_NOT_FOUND));

        Publisher publisher = publisherRepository.findById(request.getPublisherId())
                        .orElseThrow(() -> new AppException(ErrorCode.PUBLISHER_NOT_FOUND));

        // 1. Kiểm tra xem Request gửi lên có promotionId không
        if (request.getPromotionId() != null) {
            Promotion promotion = promotionRepository.findById(request.getPromotionId())
                    .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));
            book.setPromotion(promotion); //  Gán Promotion mới vào Book!
        } else {
            book.setPromotion(null); //  Nếu chọn "Không áp dụng" -> Gỡ Promotion ra khỏi Book!
        }

        book.setCategory(category);
        book.setAuthor(author);
        book.setPublisher(publisher);

        BookResponse response = mapper.toResponse(book);
        applyPromotionDetails(book, response);
        bookRepository.save(book);

        return response;
    }

    //LOGIC KHUYEN MAI
    public void applyPromotionDetails(Book book, BookResponse response) {
        Promotion promo = book.getPromotion();
        LocalDateTime now = LocalDateTime.now();

        BigDecimal originalPrice = book.getOriginalPrice() != null ? book.getOriginalPrice() : BigDecimal.ZERO;
        BigDecimal currentPrice = originalPrice;
        int discountPercent = 0;

        // Check điều kiện: Khuyến mãi tồn tại + đang active + trong thời hạn hiệu lực
        if (promo != null
                && Boolean.TRUE.equals(promo.getActive())
                && !now.isBefore(promo.getStartDate())
                && !now.isAfter(promo.getEndDate())) {

            // GIẢM GIÁ THEO %
            if (promo.getDiscountType() == DiscountType.PERCENT) {
                discountPercent = promo.getDiscountValue().intValue();
                BigDecimal discountAmount = originalPrice.multiply(promo.getDiscountValue())
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                currentPrice = originalPrice.subtract(discountAmount);
            }
            // GIẢM GIÁ TRỰC TIẾP (SỐ TIỀN CỐ ĐỊNH)
            else if (promo.getDiscountType() == DiscountType.FIXED_AMOUNT) {
                currentPrice = originalPrice.subtract(promo.getDiscountValue());

                // Check giá bị âm
                if (currentPrice.compareTo(BigDecimal.ZERO) < 0) {
                    currentPrice = BigDecimal.ZERO;
                }
                if (originalPrice.compareTo(BigDecimal.ZERO) > 0) {
                    discountPercent = originalPrice.subtract(currentPrice)
                            .multiply(BigDecimal.valueOf(100))
                            .divide(originalPrice, 0, RoundingMode.HALF_UP)
                            .intValue();
                }
            }

            // Gán thông tin khuyến mãi vào response nếu response != null
            if (response != null) {
                response.setPromotionId(promo.getId());
                response.setPromotionName(promo.getName());
                response.setPromotionEndDate(promo.getEndDate());
                response.setIsFlashSale(promo.getIsFlashSale());
            }
        }
        // KHÔNG CÓ KHUYẾN MÃI HOẶC KHUYẾN MÃI HẾT HẠN
        else {
            if (response != null) {
                response.setPromotionId(null);
                response.setPromotionName(null);
                response.setPromotionEndDate(null);
                response.setIsFlashSale(false);
            }
        }

        // 1. Luôn lưu currentPrice vào Entity Book để lưu CSDL
        book.setCurrentPrice(currentPrice);

        // 2. Nếu có truyền response thì gán dữ liệu giá & % giảm để trả về Frontend
        if (response != null) {
            response.setCurrentPrice(currentPrice);
            response.setDiscountPercent(discountPercent);
        }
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

        return bookRepository.findAll(pageable).map(book -> {
            BookResponse response = mapper.toResponse(book);
            applyPromotionDetails(book, response);
            return response;
        });
    }

    // GET BY ID
    public BookResponse getById(Integer id){
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BOOK_NOT_FOUND));

        BookResponse response = mapper.toResponse(book);
        applyPromotionDetails(book, response);
        return response;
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
        book.setPublishYear(request.getPublishYear());
        book.setPageCount(request.getPageCount());
        book.setTranslator(request.getTranslator());
        book.setLanguage(request.getLanguage());
        book.setCoverType(request.getCoverType());
        book.setWeight(request.getWeight());
        book.setDimension(request.getDimension());
        book.setStatus(request.getStatus());

        //--STOCK
        book.setStock(request.getStock());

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
            BookStatus status,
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
        return bookRepository.searchBooks(cleanKeyword, authorId, categoryId, publisherId,status, minPrice, maxPrice, pageable)
                .map(book -> {
                    BookResponse response = mapper.toResponse(book);
                    applyPromotionDetails(book, response);
                    return response;
                });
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
