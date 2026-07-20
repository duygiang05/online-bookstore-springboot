import axiosClient from "./axiosClient";

export const getAllBooks = (page) => {
    return axiosClient.get("/books", {
        params: {
            page,
            size: 8
        }
    });
};

export const getBookById = (id) => {
    return axiosClient.get(`/books/${id}`);
};

export const searchBooks = (keyword) => {
    return axiosClient.get("/books/search", {
        params: {
            keyword
        }
    });
};