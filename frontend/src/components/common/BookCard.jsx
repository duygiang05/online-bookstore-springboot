import './BookCard.css';
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { formatCurrency } from "../../utils/format.js";

function BookCard({ book, label, cart_quantity = 0, cartItemId, onQuantityChange }) {
    const [quantity, setQuantity] = useState(cart_quantity);

    useEffect(() => {
        setQuantity(cart_quantity);
    }, [cart_quantity]);

    function handleChange(action) {
        const nextQty = action === "sub" ? quantity - 1 : quantity + 1;
        setQuantity(nextQty);
        if (onQuantityChange) {
            onQuantityChange(cartItemId, nextQty);
        }
    }

    const isListView = label === "cart" || label === "order" || label === "favor";

    return (
        <article className={`book-card${isListView ? " book-card--list" : ""}`}>
            {book.imageUrl && (
                <img
                    className="book-card-image"
                    src={"http://localhost:8080/" + book.imageUrl}
                    alt={book.title || "book"}
                />
            )}
            <div className="book-card-body">
                <h3 className="book-card-title">{book.title}</h3>
                <p className="book-card-meta">
                    Tác giả: {book.authorName === undefined ? (book.author?.name || "—") : book.authorName}
                </p>
                <p className="book-card-meta">
                    Thể loại: {book.categoryName === undefined ? (book.category?.name || "—") : book.categoryName}
                </p>

                {/* KHU VỰC HIỂN THỊ GIÁ KIỂU CARD FAHASA (2 DÒNG) */}
                <div className="book-card-price-box">
                    {book.discountPercent > 0 ? (
                        <>
                            {/* DÒNG 1: GIÁ HIỆN TẠI (ĐỎ TO) + TAG % GIẢM GIÁ */}
                            <div className="book-card-price-row">
                                <span className="book-card-current-price">
                                    {formatCurrency(book.currentPrice || book.price)}
                                </span>
                                <span className="book-card-discount-badge">
                                    -{book.discountPercent}%
                                </span>
                            </div>

                            {/* DÒNG 2: GIÁ GỐC XÁM NHỎ GẠCH NGANG BÊN DƯỚI */}
                            <div className="book-card-original-price">
                                {formatCurrency(book.originalPrice)}
                            </div>
                        </>
                    ) : (
                        /* NẾU KHÔNG GIẢM GIÁ -> HIỂN THỊ GIÁ BÌNH THƯỜNG */
                        <p className="book-card-price book-card-normal-price">
                            {formatCurrency(book.originalPrice || book.price)}
                        </p>
                    )}
                </div>

                {label !== "cart" && label !== "order" && (
                    <p className="book-card-meta">Đã bán: {book.sold}</p>
                )}
                {cart_quantity !== 0 && (
                    <div className="book-card-qty">
                        <button type="button" onClick={() => handleChange("sub")} disabled={quantity === 1}>−</button>
                        <span>{quantity}</span>
                        <button type="button" onClick={() => handleChange("add")} disabled={quantity === cart_quantity}>+</button>
                    </div>
                )}
            </div>
            {label !== "cart"  && (
                <div className="book-card-actions">
                    <Link to={`/books/${book.id}`}>
                        <button type="button" className="btn btn-outline btn-sm">Chi tiết</button>
                    </Link>
                </div>
            )}
        </article>
    );
}

export default BookCard;