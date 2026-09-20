package com.kedalla.pos.controller;

import com.kedalla.pos.entity.BookingGuest;
import com.kedalla.pos.service.BookingGuestService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/booking-guests")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingGuestController {

    private final BookingGuestService service;

    public BookingGuestController(
            BookingGuestService service) {

        this.service = service;
    }

    @GetMapping("/booking/{bookingId}")
    public List<BookingGuest> getGuestsByBooking(
            @PathVariable Long bookingId) {

        return service.getGuestsByBooking(bookingId);
    }

    @PostMapping
    public ResponseEntity<BookingGuest> addGuestToBooking(
            @RequestBody BookingGuest bookingGuest) {

        BookingGuest saved =
                service.addGuestToBooking(bookingGuest);

        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeGuest(
            @PathVariable Long id) {

        boolean deleted =
                service.removeGuestFromBooking(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}