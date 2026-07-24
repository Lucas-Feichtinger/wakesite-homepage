package com.company.booking.domain.model;

import io.micronaut.data.annotation.GeneratedValue;
import io.micronaut.data.annotation.Id;
import io.micronaut.data.annotation.MappedEntity;
import io.micronaut.data.annotation.MappedProperty;
import io.micronaut.serde.annotation.Serdeable;
import java.time.LocalDateTime;
import java.util.UUID;

@MappedEntity("booking_tickets")
@Serdeable
public class BookingTicket {

    @Id
    @GeneratedValue
    private UUID id;

    @MappedProperty("booking_id")
    private UUID bookingId;

    @MappedProperty("ticket_number")
    private Integer ticketNumber;

    @MappedProperty("board_choice")
    private String boardChoice;

    private Boolean wetsuit;

    @MappedProperty("ticket_type")
    private String ticketType;

    @MappedProperty("created_at")
    private LocalDateTime createdAt;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getBookingId() {
        return bookingId;
    }

    public void setBookingId(UUID bookingId) {
        this.bookingId = bookingId;
    }

    public Integer getTicketNumber() {
        return ticketNumber;
    }

    public void setTicketNumber(Integer ticketNumber) {
        this.ticketNumber = ticketNumber;
    }

    public String getBoardChoice() {
        return boardChoice;
    }

    public void setBoardChoice(String boardChoice) {
        this.boardChoice = boardChoice;
    }

    public Boolean getWetsuit() {
        return wetsuit;
    }

    public void setWetsuit(Boolean wetsuit) {
        this.wetsuit = wetsuit;
    }

    public String getTicketType() {
        return ticketType;
    }

    public void setTicketType(String ticketType) {
        this.ticketType = ticketType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
