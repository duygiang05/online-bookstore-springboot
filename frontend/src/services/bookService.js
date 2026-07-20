import axios from "axios";

const API_URL = "http://localhost:8080/books";

export const getAllBooks = () => {
    return axios.get(API_URL);
};