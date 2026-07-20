import axios from "axios";

const API_URL = "http://localhost:8080/books";

export const getBookById = (id) => {
    return axios.get(`${API_URL}/${id}`);
};

export const searchBooks = (keyword) => {
    return axios.get(`${API_URL}/search`, {
        params: {
            keyword: keyword
        }
    });
};
export const getAllBooks = (page) => {

    return axios.get(API_URL, {

        params: {

            page: page,

            size: 8

        }

    });

}