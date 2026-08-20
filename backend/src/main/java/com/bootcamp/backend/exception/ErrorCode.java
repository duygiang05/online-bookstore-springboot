package com.bootcamp.backend.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
@AllArgsConstructor
public enum ErrorCode {
    // ================= SUCCESSFUL =================
    SUCCESS(1000, HttpStatus.OK, "Success"),

    // ================= Authentication =================
    UNAUTHORIZED(1001, HttpStatus.UNAUTHORIZED, "Unauthorized"),
    INVALID_TOKEN(1002, HttpStatus.UNAUTHORIZED, "Invalid token"),
    INVALID_PASSWORD(1004, HttpStatus.UNAUTHORIZED, "New password must be different from old password"),
    LOGIN_FAILED(1003, HttpStatus.BAD_REQUEST, "Username or password is incorrect"),
    FORBIDDEN(1403, HttpStatus.FORBIDDEN, "Access denied"),

    // ================= User =================
    USER_NOT_FOUND(2001, HttpStatus.NOT_FOUND, "User not found"),
    USER_DISABLED(2004, HttpStatus.NOT_FOUND, "User is disabled"),
    USERNAME_ALREADY_EXISTS(2002, HttpStatus.BAD_REQUEST, "Username already exists"),
    EMAIL_ALREADY_EXISTS(2003, HttpStatus.BAD_REQUEST, "Email already exists"),

    // ================= Address =================
    ADDRESS_NOT_FOUND(12001, HttpStatus.NOT_FOUND, "Address not found"),
    UNAUTHORIZED_ADDRESS_ACCESS(12002, HttpStatus.FORBIDDEN, "You do not have permission to access this address"),

    // ================= Book =================
    BOOK_NOT_FOUND(3001, HttpStatus.NOT_FOUND, "Book not found"),
    IMAGE_NOT_FOUND(3003, HttpStatus.NOT_FOUND, "Image not found"),
    OUT_OF_STOCK(3002, HttpStatus.BAD_REQUEST, "Book is out of stock"),

    // ================= Category =================
    CATEGORY_NOT_FOUND(4001, HttpStatus.NOT_FOUND, "Category not found"),

    // ================= Author =================
    AUTHOR_NOT_FOUND(5001, HttpStatus.NOT_FOUND, "Author not found"),

    // ================= Publisher =================
    PUBLISHER_NOT_FOUND(10001, HttpStatus.NOT_FOUND, "Publisher not found"),

    // ================= Promotion =================
    PROMOTION_NOT_FOUND(11001, HttpStatus.NOT_FOUND, "Promotion not found"),
    PROMOTION_NAME_EXISTS(11002, HttpStatus.BAD_REQUEST, "Promotion name already exists"),
    INVALID_PROMOTION_DATE(11003, HttpStatus.BAD_REQUEST, "Start date cannot be after end date"),
    INVALID_DISCOUNT_PERCENT(11004, HttpStatus.BAD_REQUEST, "Discount percentage cannot exceed 100%"),

    // ================= Voucher =================
    VOUCHER_NOT_FOUND(13001, HttpStatus.NOT_FOUND, "Voucher not found"),
    VOUCHER_NOT_STARTED(13002, HttpStatus.BAD_REQUEST, "Voucher is not yet active"),
    VOUCHER_EXPIRED(13003, HttpStatus.BAD_REQUEST, "Voucher has expired"),
    VOUCHER_OUT_OF_STOCK(13004, HttpStatus.BAD_REQUEST, "Voucher usage limit reached"),
    ORDER_AMOUNT_NOT_ENOUGH(13005, HttpStatus.BAD_REQUEST, "Order amount does not meet the minimum requirement for this voucher"),
    VOUCHER_USER_LIMIT_REACHED(13006, HttpStatus.BAD_REQUEST, "You have reached the maximum usage limit for this voucher"),
    VOUCHER_CODE_EXISTS(13007, HttpStatus.BAD_REQUEST, "Voucher code already exists"),

    // ================= Cart =================
    CART_NOT_FOUND(6001, HttpStatus.NOT_FOUND, "Cart not found"),
    CART_ITEM_NOT_FOUND(6002, HttpStatus.NOT_FOUND, "Cart item not found"),
    INVALID_QUANTITY(6003, HttpStatus.BAD_REQUEST, "Invalid quantity"),

    // ================= Favorite =================
    FAVORITE_ALREADY_EXISTS(7001, HttpStatus.BAD_REQUEST, "Book already exists in favorites"),
    FAVORITE_NOT_FOUND(7002, HttpStatus.NOT_FOUND, "Favorite not found"),

    // ================= Review =================
    REVIEW_ALREADY_EXISTS(8001, HttpStatus.BAD_REQUEST, "You have already reviewed this book"),

    // ================= Order =================
    INVALID_ORDER_STATUS(9002, HttpStatus.BAD_REQUEST, "Invalid order status"),
    ORDER_NOT_FOUND(9001, HttpStatus.NOT_FOUND, "Order not found"),

    // ================= Notification =================
    NOTIFICATION_NOT_FOUND(13001, HttpStatus.NOT_FOUND, "Notification not found"),

    // ================= OTP / Forgot Password =================
    OTP_INVALID(14001, HttpStatus.BAD_REQUEST, "Mã OTP không chính xác hoặc đã qua sử dụng"),
    OTP_EXPIRED(14002, HttpStatus.BAD_REQUEST, "Mã OTP đã hết hạn, vui lòng yêu cầu mã mới"),
    EMAIL_REQUIRED(14003, HttpStatus.BAD_REQUEST, "Email không được để trống"),
    OTP_REQUIRED(14004, HttpStatus.BAD_REQUEST, "Mã OTP không được để trống"),
    PASSWORD_TOO_SHORT(14005, HttpStatus.BAD_REQUEST, "Mật khẩu mới phải có ít nhất 6 ký tự");

    private final int code;
    private final HttpStatus status;
    private final String message;
}