package com.kedalla.pos.service;

import com.kedalla.pos.entity.BookingGuest;
import com.kedalla.pos.repository.BookingGuestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookingGuestService {

    private final BookingGuestRepository repository;

    public BookingGuestService(
            BookingGuestRepository repository) {

        this.repository = repository;
    }

    public List<BookingGuest> getGuestsByBooking(
            Long bookingId) {

        return repository.findByBookingId(bookingId);
    }

    public BookingGuest addGuestToBooking(
            BookingGuest bookingGuest) {

        boolean exists =
                repository.existsByBookingIdAndGuestId(
                        bookingGuest.getBookingId(),
                        bookingGuest.getGuestId()
                );

        if (exists) {
            throw new RuntimeException(
                    "Guest is already added to this booking."
            );
        }

        return repository.save(bookingGuest);
    }

    public boolean removeGuestFromBooking(Long id) {

        if (!repository.existsById(id)) {
            return false;
        }

        repository.deleteById(id);

        return true;
    }
}