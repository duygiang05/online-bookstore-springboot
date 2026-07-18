package com.bootcamp.backend.dto.response;

public class BookResponse {
    private Integer id;

    private String title;

    private Double price;

    private Integer quantity;

    private String authorName;

    private String categoryName;


    public Double getPrice() {
        return price;
    }

    public Integer getId() {
        return id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthorName() {
        return authorName;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
