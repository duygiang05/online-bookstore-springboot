import { useEffect, useState } from "react";
import { getAllBooks } from "../services/bookService";
import BookCard from "../components/BookCard";

function HomePage() {

    const [books, setBooks] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBooks(page);
    }, [page]);

    async function loadBooks(currentPage) {

        try {

            setLoading(true);

            const response = await getAllBooks(currentPage);

            setBooks(response.data.content);
            setTotalPages(response.data.totalPages);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    }

    if (loading) {

        return (
            <div className="text-center py-20 text-xl">
                Loading...
            </div>
        );

    }

    return (

        <div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                {books.map(book => (

                    <BookCard
                        key={book.id}
                        book={book}
                    />

                ))}

            </div>

            <div className="flex justify-center gap-2 mt-10">

                {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                ).map(pageNumber => (

                    <button
                        key={pageNumber}
                        onClick={() => setPage(pageNumber - 1)}
                        className={
                            page === pageNumber - 1
                                ? "bg-blue-600 text-white px-4 py-2 rounded"
                                : "bg-gray-200 px-4 py-2 rounded"
                        }
                    >
                        {pageNumber}
                    </button>

                ))}

            </div>

        </div>

    );

}

export default HomePage;