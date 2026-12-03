package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.pricing.domain.service.PriceService;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class AvailabilityServiceTest {

    @Mock
    private ScheduledSessionRepository sessionRepository;
    @Mock
    private SessionTypeRepository sessionTypeRepository;
    @Mock
    private PriceService priceService;

    private AvailabilityService availabilityService;

    private static final UUID SHARED_TYPE_ID = UUID.randomUUID();
    private static final UUID RENTAL_TYPE_ID = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        availabilityService = new AvailabilityService(sessionRepository, sessionTypeRepository, priceService);
    }

    private SessionType sharedSessionType() {
        SessionType type = new SessionType();
        type.setId(SHARED_TYPE_ID);
        type.setCode("SESSION");
        type.setPriceAdult(new BigDecimal("50.00"));
        type.setPriceChild(new BigDecimal("30.00"));
        return type;
    }

    private SessionType rentalSessionType() {
        SessionType type = new SessionType();
        type.setId(RENTAL_TYPE_ID);
        type.setCode("RENTAL");
        type.setPriceAdult(new BigDecimal("100.00"));
        type.setPriceChild(new BigDecimal("100.00"));
        return type;
    }

    private ScheduledSession activeSession(UUID typeId, int capacity, int bookedCount) {
        ScheduledSession session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setSessionTypeId(typeId);
        session.setStartTime(LocalDateTime.now().plusDays(1));
        session.setEndTime(LocalDateTime.now().plusDays(1).plusHours(1));
        session.setCapacity(capacity);
        session.setBookedCount(bookedCount);
        session.setStatus("ACTIVE");
        return session;
    }

    @Test
    void findBetween_appliesDynamicRentalBlockToOverlappingSharedSession() {
        LocalDate day = LocalDate.now().plusDays(1);
        ScheduledSession sharedSession = activeSession(SHARED_TYPE_ID, 12, 3);
        SessionType type = sharedSessionType();

        ScheduledSession exclusiveRental = activeSession(RENTAL_TYPE_ID, 4, 4);
        exclusiveRental.setStartTime(sharedSession.getStartTime());
        exclusiveRental.setEndTime(sharedSession.getEndTime());

        when(sessionRepository.findBetween(any(), any())).thenReturn(List.of(sharedSession));
        when(sessionRepository.findExclusiveOverlapping(any(), any())).thenReturn(List.of(exclusiveRental));
        when(sessionTypeRepository.findAll()).thenReturn(List.of(type));

        List<ScheduledSession> result = availabilityService.findBetween(day, day);

        assertEquals(1, result.size());
        assertEquals(5, result.get(0).getBookedCount());
    }

    @Test
    void findBetween_excludesRentalSessionsFromResults() {
        LocalDate day = LocalDate.now().plusDays(1);
        ScheduledSession sharedSession = activeSession(SHARED_TYPE_ID, 12, 3);
        SessionType sharedType = sharedSessionType();

        ScheduledSession exclusiveRental = activeSession(RENTAL_TYPE_ID, 4, 4);
        SessionType rentalType = rentalSessionType();

        when(sessionRepository.findBetween(any(), any()))
                .thenReturn(List.of(sharedSession, exclusiveRental));
        when(sessionRepository.findExclusiveOverlapping(any(), any())).thenReturn(List.of(exclusiveRental));
        when(sessionTypeRepository.findAll()).thenReturn(List.of(sharedType, rentalType));

        List<ScheduledSession> result = availabilityService.findBetween(day, day);

        assertEquals(1, result.size());
        assertEquals(sharedSession.getId(), result.get(0).getId());
    }

    // ---- B6: range validation ----

    @Test
    void findBetween_fromAfterTo_throwsBadRequest() {
        LocalDate from = LocalDate.of(2027, 1, 10);
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.findBetween(from, from.minusDays(1)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(sessionRepository, never()).findBetween(any(), any());
    }

    @Test
    void findBetween_moreThan62Days_throwsBadRequest() {
        LocalDate from = LocalDate.of(2027, 1, 1);
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.findBetween(from, from.plusDays(63)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(sessionRepository, never()).findBetween(any(), any());
    }

    @Test
    void findBetween_exactly62Days_isAllowed() {
        LocalDate from = LocalDate.of(2027, 1, 1);
        when(sessionRepository.findBetween(any(), any())).thenReturn(List.of());
        when(sessionRepository.findExclusiveOverlapping(any(), any())).thenReturn(List.of());
        when(sessionTypeRepository.findAll()).thenReturn(List.of());

        assertEquals(0, availabilityService.findBetween(from, from.plusDays(62)).size());
    }

    @Test
    void findBetweenForAdmin_fromAfterTo_throwsBadRequest() {
        LocalDate from = LocalDate.of(2027, 1, 10);
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.findBetweenForAdmin(from, from.minusDays(1)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void findBetweenForAdmin_moreThan62Days_throwsBadRequest() {
        LocalDate from = LocalDate.of(2027, 1, 1);
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.findBetweenForAdmin(from, from.plusDays(63)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void findBetweenForAdmin_exactly62Days_isAllowedAndKeepsRentals() {
        LocalDate from = LocalDate.of(2027, 1, 1);
        ScheduledSession rental = activeSession(RENTAL_TYPE_ID, 6, 0);
        when(sessionRepository.findBetween(any(), any())).thenReturn(List.of(rental));
        when(sessionRepository.findExclusiveOverlapping(any(), any())).thenReturn(List.of());
        when(sessionTypeRepository.findAll()).thenReturn(List.of(rentalSessionType()));

        assertEquals(1, availabilityService.findBetweenForAdmin(from, from.plusDays(62)).size());
    }

    @Test
    void getRentalAvailabilityRange_fromAfterTo_throwsBadRequest() {
        LocalDate from = LocalDate.of(2027, 1, 10);
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.getRentalAvailabilityRange(from, from.minusDays(1)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void getRentalAvailabilityRange_moreThan62Days_throwsBadRequest() {
        LocalDate from = LocalDate.of(2027, 1, 1);
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.getRentalAvailabilityRange(from, from.plusDays(63)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(sessionRepository, never()).countExclusiveOverlaps(any(), any());
    }

    @Test
    void getRentalAvailabilityRange_exactly62Days_returns63Days() {
        LocalDate from = LocalDate.of(2027, 1, 1);

        var result = availabilityService.getRentalAvailabilityRange(from, from.plusDays(62));

        assertEquals(63, result.size());
        assertEquals("FREE", result.get(0).status());
    }

    // ---- B7: soft-deleted sessions ----

    @Test
    void findById_softDeletedSession_throwsNotFound() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        session.setDeletedAt(LocalDateTime.now());
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> availabilityService.findById(session.getId()));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void findById_missingSession_throwsNotFound() {
        UUID id = UUID.randomUUID();
        when(sessionRepository.findById(id)).thenReturn(Optional.empty());

        HttpStatusException ex = assertThrows(HttpStatusException.class, () -> availabilityService.findById(id));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }
}
