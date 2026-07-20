function BookCard({ title, price }) {
    return (
        <div>
            <h2>{title}</h2>
            <p>{price} VNĐ</p>
            <hr />
        </div>
    );
}

export default BookCard;