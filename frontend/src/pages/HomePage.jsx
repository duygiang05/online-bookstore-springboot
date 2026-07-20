import "./HomePage.css";
import { useEffect, useState } from "react";
import {getAllBooks, searchBooks} from "../services/bookService";
import BookCard from "../components/BookCard";
import Header from "../components/Header";

function HomePage() {

    const [books, setBooks] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    async function loadBooks() {
        try {
            const response = await getAllBooks(page);

            setBooks(response.data.content);

            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {

        loadBooks();

    }, [page]);

    useEffect(() => {

        const timer = setTimeout(() => {

            if(keyword.trim()===""){

                loadBooks();

            }else{

                search();

            }

        },500);

        return () => clearTimeout(timer);

    },[keyword]);

    async function search(){

        try{

            const response = await searchBooks(keyword);

            setBooks(response.data.content);

        }catch(error){

            console.log(error);

        }

    }


    return (
        <div>
            <Header />

            <input
                type="text"
                placeholder="Tìm kiếm sách..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
            />
            <div className="book-list">

                {books.map(book => (
                    <BookCard
                        key={book.id}
                        book={book}
                    />
                ))}

            </div>

            <div className="pagination">

                {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                ).map(pageNumber => (

                    <button

                        key={pageNumber}

                        className={
                            page === pageNumber - 1
                                ? "active"
                                : ""
                        }

                        onClick={() => setPage(pageNumber - 1)}

                    >

                        {pageNumber}

                    </button>

                ))}

            </div>
        </div>
    );
}

export default HomePage;