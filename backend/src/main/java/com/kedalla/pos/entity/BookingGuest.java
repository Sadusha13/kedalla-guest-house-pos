package com.kedalla.pos.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "booking_guests",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"booking_id", "guest_id"}
        )
    }
)
public class BookingGuest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_id", nullable = false)
    private Long bookingId;

    @Column(name = "guest_id", nullable = false)
    private Long guestId;

    @Column(name = "guest_type", nullable = false)
    private String guestType;

    public BookingGuest() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getGuestId() {
        return guestId;
    }

    public void setGuestId(Long guestId) {
        this.guestId = guestId;
    }

    public String getGuestType() {
        return guestType;
    }

    public void setGuestType(String guestType) {
        this.guestType = guestType;
    }
}