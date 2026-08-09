package com.bootcamp.backend.mapper;

import com.bootcamp.backend.dto.request.PublisherRequest;
import com.bootcamp.backend.dto.response.PublisherResponse;
import com.bootcamp.backend.entity.Publisher;
import org.springframework.stereotype.Component;

@Component
public class PublisherMapper {
    public PublisherResponse toResponse(Publisher publisher) {
        PublisherResponse response = new PublisherResponse();

        response.setId(publisher.getId());
        response.setName(publisher.getName());
        return response;
    }

    public Publisher toEntity(PublisherRequest request) {
        Publisher publisher = new Publisher();

        publisher.setName(request.getName());

        return publisher;
    }
}
