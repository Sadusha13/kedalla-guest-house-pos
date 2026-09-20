package com.kedalla.pos.repository;

import com.kedalla.pos.entity.BookingGuest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingGuestRepository
        extends JpaRepository<BookingGuest, Long> {

    List<BookingGuest> findByBookingId(Long bookingId);

    List<BookingGuest> findByGuestId(Long guestId);

    boolean existsByBookingIdAndGuestId(
            Long bookingId,
            Long guestId
    );
}