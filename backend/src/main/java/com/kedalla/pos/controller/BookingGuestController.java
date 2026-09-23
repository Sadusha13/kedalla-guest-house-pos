package com.kedalla.pos.controller;

import com.kedalla.pos.entity.BookingGuest;
import com.kedalla.pos.service.BookingGuestService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/booking-guests")
@CrossOrigin(origins = "http://localhost:5173")
@PreAuthorize("hasAnyRole('OWNER', 'STAFF')")
public class BookingGuestController {

    private final BookingGuestService service;

    public BookingGuestController(
            BookingGuestService service) {

        this.service = service;
    }

    // =========================================
    // GET GUESTS BY BOOKING
    // =========================================

    @GetMapping("/booking/{bookingId}")
    public List<BookingGuest> getGuestsByBooking(
            @PathVariable Long bookingId) {

        return service.getGuestsByBooking(bookingId);
    }

    // =========================================
    // ADD GUEST TO BOOKING
    // =========================================

    @PostMapping
    public ResponseEntity<BookingGuest> addGuestToBooking(
            @RequestBody BookingGuest bookingGuest) {

        BookingGuest saved =
                service.addGuestToBooking(bookingGuest);

        return ResponseEntity.ok(saved);
    }

    // =========================================
    // REMOVE GUEST FROM BOOKING
    // =========================================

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