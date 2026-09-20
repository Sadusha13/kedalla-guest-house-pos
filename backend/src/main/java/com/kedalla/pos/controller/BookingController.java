package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Booking;
import com.kedalla.pos.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }


    // ==========================================
    // GET ALL BOOKINGS
    // ==========================================

    @GetMapping
    public List<Booking> getAllBookings() {

        return bookingService.getAllBookings();
    }


    // ==========================================
    // GET BOOKING BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBookingById(
            @PathVariable Long id) {

        return bookingService.getBookingById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    // ==========================================
    // CREATE BOOKING
    // ==========================================

    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestBody Booking booking) {

        try {

            Booking savedBooking =
                    bookingService.createBooking(booking);

            return ResponseEntity.ok(savedBooking);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(409)
                    .body(e.getMessage());
        }
    }


    // ==========================================
    // UPDATE BOOKING
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateBooking(
            @PathVariable Long id,
            @RequestBody Booking booking) {

        try {

            return bookingService.updateBooking(
                            id,
                            booking
                    )

                    .map(ResponseEntity::ok)

                    .orElse(
                            ResponseEntity.notFound().build()
                    );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(409)
                    .body(e.getMessage());
        }
    }


    // ==========================================
    // CHECK-IN BOOKING
    // ==========================================

    @PostMapping("/{id}/check-in")
    public ResponseEntity<?> checkIn(
            @PathVariable Long id) {

        try {

            Booking booking =
                    bookingService.checkIn(id);

            return ResponseEntity.ok(booking);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(409)
                    .body(e.getMessage());
        }
    }


    // ==========================================
    // CHECK-OUT BOOKING
    // ==========================================

    @PostMapping("/{id}/check-out")
    public ResponseEntity<?> checkOut(
            @PathVariable Long id) {

        try {

            Booking booking =
                    bookingService.checkOut(id);

            return ResponseEntity.ok(booking);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(409)
                    .body(e.getMessage());
        }
    }


    // ==========================================
    // DELETE BOOKING
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(
            @PathVariable Long id) {

        boolean deleted =
                bookingService.deleteBooking(id);

        if (!deleted) {

            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}