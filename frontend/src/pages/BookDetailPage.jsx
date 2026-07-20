import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getBookById } from "../services/bookService";
import "./BookDetailPage.css";

const API = "http://localhost:8080";

function BookDetailPage() {

    const { id } = useParams();

    const [book, setBook] = useState(null);

    useEffect(() => {

        loadBook();

    }, [id]);

    async function loadBook() {

        try {

            const response = await getBookById(id);

            setBook(response.data);

        } catch (error) {

            console.log(error);

        }

    }

    if (!book) {

        return <h2>Loading...</h2>;

    }

    return (

        <div className="book-detail">

            <div className="left">

                <img
                    src={`${API}/${book.imageUrl}`}
                    alt={book.title}
                    className="book-image"
                />

            </div>

            <div className="right">

                <h1>{book.title}</h1>

                <h3>{book.authorName}</h3>

                <p>{book.categoryName}</p>

                <h2>

                    {book.price.toLocaleString()} VNĐ

                </h2>

                <p>

                    Còn lại: {book.quantity}

                </p>
                <p>
                    ⭐⭐⭐⭐⭐ 4.8 (120 đánh giá)<br/>

                    Đã bán: 520<br/>

                    Miễn phí vận chuyển<br/>

                    Còn lại: 120<br/>
                </p>

                <div className="button-group">

                    <button>Mua ngay</button>

                    <button>Thêm vào giỏ</button>

                </div>

            </div>

        </div>

    );

}

export default BookDetailPage;