package com.company.newsevents.domain.service;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import com.company.newsevents.domain.model.Event;
import com.company.newsevents.domain.repository.EventRepository;
import com.company.newsevents.interfaces.rest.dto.NewsEventResponse;
import com.company.newsevents.interfaces.rest.dto.NewsEventUpdateRequest;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Singleton
public class NewsEventService {

    private final EventRepository eventRepository;

    public NewsEventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public List<NewsEventResponse> findAll() {
        return eventRepository.findAllOrderBySortOrder()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public NewsEventResponse update(UUID id, NewsEventUpdateRequest request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "News event not found."));

        event.setTitle(request.title());
        event.setEventDate(request.eventDate());
        event.setDescription(request.description());
        event.setImageUrl(request.imageUrl());
        event.setSortOrder(request.sortOrder());
        event.setUpdatedAt(LocalDateTime.now());

        return toResponse(eventRepository.update(event));
    }

    private NewsEventResponse toResponse(Event event) {
        return new NewsEventResponse(
                event.getId(),
                event.getTitle(),
                event.getEventDate(),
                event.getDescription(),
                event.getImageUrl(),
                event.getSortOrder());
    }
}
