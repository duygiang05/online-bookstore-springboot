import AuthorCard from "./AuthorCard.jsx";

function ListAuthor({ authors }) {
    return (
        <>
            {authors.map(author => (
                <AuthorCard author={author} key={author.name} />
            ))}
        </>
    );
}

export default ListAuthor;
