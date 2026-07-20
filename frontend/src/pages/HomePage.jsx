import { useEffect, useState } from "react";
import { getAllBooks } from "../services/bookService";
import BookCard from "../components/BookCard";

function HomePage() {

    const [books, setBooks] = useState([]);

    useEffect(() => {
        loadBooks();
    }, []);

    async function loadBooks() {
        try {
            const response = await getAllBooks();

            console.log(response);

            setBooks(response.data);
        } catch (error) {
            console.error("Load books failed:", error);
        }
    }

    return (
        <div>
            {books.map(book => (
                <BookCard
                    key={book.id}
                    title={book.title}
                    price={book.price}
                />
            ))}
        </div>
    );
}

export default HomePage;