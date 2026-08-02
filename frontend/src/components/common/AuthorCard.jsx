function AuthorCard({ author }) {
    return (
        <>
            <p>Ten : {author.name}</p>
            <p>Tieu su : {author.bio}</p>
        </>
    );
}

export default AuthorCard;
