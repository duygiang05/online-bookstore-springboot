import BookCard from "../../components/common/BookCard.jsx";
import { useEffect, useState } from "react";
import SearchBook from "../../components/common/SearchBook.jsx";
import { apiRequest } from "../../services/api.js";

function HomePage() {
    const [array, setArray] = useState([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const getBooks = async () => {
            try {
                setLoading(true);
                const data = await apiRequest(`/books?page=${page}&size=10`);
                setArray(data);
                setError(null);
            } catch (err) {
                console.error("Error loading books", err);
                setError("Không thể tải dữ liệu sách.");
            } finally {
                setLoading(false);
            }
        };
        getBooks();
    }, [page]);

    if (loading) {
        return <div className="loading-state">Đang tải dữ liệu sách...</div>;
    }

    if (error) {
        return (
            <div className="page-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <h1 className="page-title">Khám phá sách</h1>
            <p className="page-subtitle">Tuyển chọn những cuốn sách hay nhất dành cho bạn</p>
            <SearchBook />
            <div className="book-grid">
                {array?.content?.map(book => (
                    <BookCard book={book} key={book.id} label={"home"} />
                ))}
            </div>
            <div className="pagination">
                <button type="button" className="btn btn-outline btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button>
                <span>{(array?.number || 0) + 1}</span>
                <button type="button" className="btn btn-outline btn-sm" disabled={page >= (array?.totalPages || 1) - 1} onClick={() => setPage(page + 1)}>Trang sau</button>
            </div>
        </div>
    );
}

export default HomePage;
