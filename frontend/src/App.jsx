import BookCard from "./components/BookCard";

function App() {

    const books = [
        {
            id: 1,
            title: "Java Core",
            price: 200000
        },
        {
            id: 2,
            title: "Spring Boot",
            price: 300000
        },
        {
            id: 3,
            title: "Docker",
            price: 400000
        }
    ];

    return (
        <>
            {books.map(book => (
                <BookCard
                    key={book.id}
                    title={book.title}
                    price={book.price}
                />
            ))}
        </>
    );
}

export default App;