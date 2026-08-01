package com.company.newsevents.domain.service;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.newsevents.domain.model.Event;
import com.company.newsevents.domain.repository.EventRepository;
import com.company.newsevents.interfaces.rest.dto.NewsEventCreateRequest;
import com.company.newsevents.interfaces.rest.dto.NewsEventResponse;
import com.company.newsevents.interfaces.rest.dto.NewsEventUpdateRequest;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Singleton
public class NewsEventService {

    private final EventRepository eventRepository;
    private final AuthenticationRepository authenticationRepository;

    public NewsEventService(EventRepository eventRepository, AuthenticationRepository authenticationRepository) {
        this.eventRepository = eventRepository;
        this.authenticationRepository = authenticationRepository;
    }

    @Transactional(readOnly = true)
    public List<NewsEventResponse> findAll() {
        return eventRepository.findAllOrderBySortOrder()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public NewsEventResponse create(NewsEventCreateRequest request, String creatorEmail) {
        UUID createdBy = authenticationRepository.findByEmail(creatorEmail)
                .map(user -> user.getId())
                .orElse(null);

        Event event = new Event();
        event.setTitle(request.title());
        event.setEventDate(request.eventDate());
        event.setDescription(request.description());
        event.setImageUrl(request.imageUrl());
        event.setSortOrder(request.sortOrder());
        event.setCreatedBy(createdBy);
        event.setCreatedAt(LocalDateTime.now());
        event.setUpdatedAt(LocalDateTime.now());

        return toResponse(eventRepository.save(event));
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

    @Transactional
    public void delete(UUID id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "News event not found."));

        event.setDeletedAt(LocalDateTime.now());
        eventRepository.update(event);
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
