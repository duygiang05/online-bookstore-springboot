package com.bootcamp.backend.service;

import com.bootcamp.backend.dto.request.PublisherRequest;
import com.bootcamp.backend.dto.response.PublisherResponse;
import com.bootcamp.backend.entity.Publisher;
import com.bootcamp.backend.exception.AppException;
import com.bootcamp.backend.exception.ErrorCode;
import com.bootcamp.backend.mapper.PublisherMapper;
import com.bootcamp.backend.repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PublisherService {
    private final PublisherRepository publisherRepository;
    private final PublisherMapper publisherMapper;

    //GET ALL
    public List<PublisherResponse> getAll() {
        return publisherRepository.findAll().stream().map(publisherMapper :: toResponse).toList();
    }

    //GET BY ID
    public PublisherResponse getById(Integer publisherId) {
        Publisher publisher = publisherRepository.findById(publisherId)
                .orElseThrow(()->new AppException(ErrorCode.PUBLISHER_NOT_FOUND));

        return publisherMapper.toResponse(publisher);
    }

    //CREATE
    public PublisherResponse create(PublisherRequest request) {
        Publisher publisher = new Publisher();

        publisher.setName(request.getName());
        publisherRepository.save(publisher);

        return publisherMapper.toResponse(publisher);
    }

    //UPDATE
    public PublisherResponse update(Integer id ,PublisherRequest request) {
        Publisher publisher = publisherRepository.findById(id)
                        .orElseThrow(() -> new AppException(ErrorCode.PUBLISHER_NOT_FOUND));

        publisher.setName(request.getName());
        publisherRepository.save(publisher);

        return publisherMapper.toResponse(publisher);
    }

    //DELETE
    public void delete(Integer id) {
        publisherRepository.deleteById(id);
    }

}
