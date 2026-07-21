import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";

function BookCard({ book }) {

    return (

        <div className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden">

            <img
                src={
                    book.imageUrl
                        ? `http://localhost:8080/${book.imageUrl}`
                        : "https://placehold.co/300x400?text=No+Image"
                }
                className="w-full h-60 object-cover"
                alt={book.title}
            />

            <div className="p-4">

                <h2 className="font-bold text-lg">

                    {book.title}

                </h2>

                <p className="text-gray-500 mt-1">

                    {book.authorName}

                </p>

                <p className="text-gray-400 text-sm">

                    {book.categoryName}

                </p>

                <p className="text-red-600 font-bold mt-3">

                    {formatPrice(book.price)}

                </p>

                <Link

                    to={`/books/${book.id}`}

                    className="block mt-4 bg-blue-600 text-white rounded-lg py-2 text-center hover:bg-blue-700"

                >

                    Xem chi tiết

                </Link>

            </div>

        </div>

    );

}

export default BookCard;