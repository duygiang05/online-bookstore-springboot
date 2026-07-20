import "./BookCard.css";
import { Link } from "react-router-dom";

const API = "http://localhost:8080";

function BookCard({ book }) {

    console.log(book);
    return (
        <div className="book-card">

            <img
                className="book-image"
                src={`${API}/${book.imageUrl}`}
                alt={book.title}
            />

            <div className="book-content">

                <h3>{book.title}</h3>

                <p>{book.authorName ?? "Unknown Author"}</p>

                <h2>{book.price.toLocaleString()} VNĐ</h2>

                <Link
                    className="detail-btn"
                    to={`/books/${book.id}`}
                >
                    Xem chi tiết
                </Link>
            </div>

        </div>
    );
}

export default BookCard;