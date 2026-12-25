package com.kedalla.pos.service;

import com.kedalla.pos.entity.Booking;
import com.kedalla.pos.entity.BookingGuest;
import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.BookingGuestRepository;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final BookingGuestRepository bookingGuestRepository;

    public BookingService(
            BookingRepository bookingRepository,
            RoomRepository roomRepository,
            BookingGuestRepository bookingGuestRepository) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.bookingGuestRepository = bookingGuestRepository;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    @Transactional
    public Booking createBooking(Booking booking) {
        validateBookingPayload(booking);

        Optional<Booking> existingBooking =
                bookingRepository.findByBookingNo(booking.getBookingNo().trim());

        if (existingBooking.isPresent()) {
            throw new IllegalArgumentException(
                    "Booking number already exists: " + booking.getBookingNo()
            );
        }

        booking.setBookingNo(booking.getBookingNo().trim());

        List<Booking> overlappingBookings =
                bookingRepository.findOverlappingBookings(
                        booking.getRoomId(),
                        booking.getCheckIn(),
                        booking.getCheckOut()
                );

        if (!overlappingBookings.isEmpty()) {
            throw new IllegalArgumentException(
                    "Room " + booking.getRoomId() + " is already booked for the selected time."
            );
        }

        Room room = roomRepository.findById(booking.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException("Room not found."));

        if (!"AVAILABLE".equalsIgnoreCase(room.getStatus())) {
            throw new IllegalArgumentException("Only AVAILABLE rooms can be reserved.");
        }

        if (booking.getStatus() == null || booking.getStatus().isBlank()) {
            booking.setStatus("RESERVED");
        } else {
            booking.setStatus(booking.getStatus().trim().toUpperCase());
        }

        Booking savedBooking = bookingRepository.save(booking);

        if ("RESERVED".equalsIgnoreCase(savedBooking.getStatus())
                || "CONFIRMED".equalsIgnoreCase(savedBooking.getStatus())) {
            room.setStatus("RESERVED");
            roomRepository.save(room);
        }

        return savedBooking;
    }

    @Transactional
    public Optional<Booking> updateBooking(Long id, Booking updatedBooking) {
        validateBookingPayload(updatedBooking);

        return bookingRepository.findById(id).map(booking -> {
            Long previousRoomId = booking.getRoomId();
            String cleanBookingNo = updatedBooking.getBookingNo().trim();

            Optional<Booking> duplicateBooking =
                    bookingRepository.findByBookingNo(cleanBookingNo);

            if (duplicateBooking.isPresent()
                    && !duplicateBooking.get().getId().equals(id)) {
                throw new IllegalArgumentException(
                        "Booking number already exists: " + cleanBookingNo
                );
            }

            List<Booking> overlappingBookings =
                    bookingRepository.findOverlappingBookings(
                            updatedBooking.getRoomId(),
                            updatedBooking.getCheckIn(),
                            updatedBooking.getCheckOut()
                    );

            boolean conflictExists = overlappingBookings.stream()
                    .anyMatch(existing -> !existing.getId().equals(id));

            if (conflictExists) {
                throw new IllegalArgumentException(
                        "Room " + updatedBooking.getRoomId() + " is already booked for the selected time."
                );
            }

            String nextStatus = updatedBooking.getStatus() == null || updatedBooking.getStatus().isBlank()
                    ? booking.getStatus()
                    : updatedBooking.getStatus().trim().toUpperCase();

            booking.setBookingNo(cleanBookingNo);
            booking.setRoomId(updatedBooking.getRoomId());
            booking.setCheckIn(updatedBooking.getCheckIn());
            booking.setCheckOut(updatedBooking.getCheckOut());
            booking.setNumberOfGuests(updatedBooking.getNumberOfGuests());
            booking.setRoomPrice(updatedBooking.getRoomPrice());
            booking.setStatus(nextStatus);

            Booking savedBooking = bookingRepository.save(booking);

            if (!previousRoomId.equals(updatedBooking.getRoomId())) {
                roomRepository.findById(previousRoomId)
                        .filter(room -> "RESERVED".equalsIgnoreCase(room.getStatus()))
                        .ifPresent(room -> {
                            room.setStatus("AVAILABLE");
                            roomRepository.save(room);
                        });
            }

            updateRoomStatusForBooking(savedBooking);
            return savedBooking;
        });
    }

    @Transactional
    public boolean deleteBooking(Long id) {
        Optional<Booking> bookingOpt = bookingRepository.findById(id);
        if (bookingOpt.isEmpty()) {
            return false;
        }

        Booking booking = bookingOpt.get();

        List<BookingGuest> links = bookingGuestRepository.findByBookingId(id);
        if (!links.isEmpty()) {
            bookingGuestRepository.deleteAll(links);
        }

        if ("RESERVED".equalsIgnoreCase(booking.getStatus())
                || "CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
            roomRepository.findById(booking.getRoomId())
                    .filter(room -> "RESERVED".equalsIgnoreCase(room.getStatus()))
                    .ifPresent(room -> {
                        room.setStatus("AVAILABLE");
                        roomRepository.save(room);
                    });
        } else if ("CHECKED_IN".equalsIgnoreCase(booking.getStatus())) {
            roomRepository.findById(booking.getRoomId())
                    .filter(room -> "OCCUPIED".equalsIgnoreCase(room.getStatus()))
                    .ifPresent(room -> {
                        room.setStatus("AVAILABLE");
                        roomRepository.save(room);
                    });
        }

        bookingRepository.deleteById(id);
        return true;
    }

    private void updateRoomStatusForBooking(Booking booking) {
        roomRepository.findById(booking.getRoomId()).ifPresent(room -> {
            if ("RESERVED".equalsIgnoreCase(booking.getStatus())
                    || "CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
                if ("AVAILABLE".equalsIgnoreCase(room.getStatus())) {
                    room.setStatus("RESERVED");
                    roomRepository.save(room);
                }
            } else if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
                if ("RESERVED".equalsIgnoreCase(room.getStatus())) {
                    room.setStatus("AVAILABLE");
                    roomRepository.save(room);
                }
            }
        });
    }

    private void validateBookingPayload(Booking booking) {
        if (booking == null) {
            throw new IllegalArgumentException("Booking information is required.");
        }
        if (booking.getBookingNo() == null || booking.getBookingNo().isBlank()) {
            throw new IllegalArgumentException("Booking number is required.");
        }
        if (booking.getRoomId() == null) {
            throw new IllegalArgumentException("Room is required.");
        }
        if (booking.getCheckIn() == null) {
            throw new IllegalArgumentException("Check-in date and time are required.");
        }
        if (booking.getCheckOut() == null) {
            throw new IllegalArgumentException("Check-out date and time are required.");
        }
        if (!booking.getCheckOut().isAfter(booking.getCheckIn())) {
            throw new IllegalArgumentException("Check-out must be after check-in.");
        }
        if (booking.getNumberOfGuests() == null || booking.getNumberOfGuests() < 1) {
            throw new IllegalArgumentException("Number of guests must be at least 1.");
        }
        if (booking.getRoomPrice() != null && booking.getRoomPrice() < 0) {
            throw new IllegalArgumentException("Room price cannot be negative.");
        }
    }

    public Optional<Booking> findByBookingNo(String bookingNo) {
        return bookingRepository.findByBookingNo(bookingNo);
    }

    @Transactional
    public Booking checkIn(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found."));

        if (!"RESERVED".equalsIgnoreCase(booking.getStatus())
                && !"CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
            throw new IllegalArgumentException(
                    "Only RESERVED or CONFIRMED bookings can be checked in."
            );
        }

        Room room = roomRepository.findById(booking.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException("Room not found."));

        if ("OCCUPIED".equalsIgnoreCase(room.getStatus())) {
            throw new IllegalArgumentException(
                    "Room " + room.getRoomNumber() + " is already occupied."
            );
        }

        booking.setStatus("CHECKED_IN");
        room.setStatus("OCCUPIED");

        roomRepository.save(room);
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking checkOut(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found."));

        if (!"CHECKED_IN".equalsIgnoreCase(booking.getStatus())) {
            throw new IllegalArgumentException(
                    "Only CHECKED_IN bookings can be checked out."
            );
        }

        Room room = roomRepository.findById(booking.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException("Room not found."));

        booking.setStatus("CHECKED_OUT");
        room.setStatus("CLEANING");

        roomRepository.save(room);
        return bookingRepository.save(booking);
    }
}
